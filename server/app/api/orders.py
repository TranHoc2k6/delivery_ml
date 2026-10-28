from datetime import datetime, timezone
from decimal import Decimal
from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select, text
from sqlalchemy.orm import joinedload
from app.api.deps import CurrentUser, DbSession, RequireAdminOrStaff, RequireAnyAuth
from app.core.order_status import can_transition, get_allowed_next_statuses
from app.models.customer import Customer
from app.models.order import Order, OrderPriority, OrderStatus
from app.models.order_tracking import OrderTracking
from app.models.shipper import Shipper, ShipperStatus
from app.models.user import UserRole
from app.schemas.common import PaginatedResponse
from app.schemas.order import OrderAssign, OrderCreate, OrderListOut, OrderOut, OrderStatusUpdate, OrderUpdate
from app.schemas.tracking import TrackingOut

router = APIRouter(prefix="/orders", tags=["Orders"])


def _generate_order_code(db) -> str:
    today = datetime.now(timezone.utc).strftime("%Y%m%d")
    prefix = f"DMS-{today}-"
    lock_key = int(today) % 2147483647
    db.execute(text(f"SELECT pg_advisory_xact_lock({lock_key})"))
    count = db.execute(select(func.count()).select_from(Order).where(Order.order_code.like(f"{prefix}%"))).scalar() or 0
    seq = count + 1
    code = f"{prefix}{seq:05d}"
    exists = db.execute(select(Order.id).where(Order.order_code == code)).scalar_one_or_none()
    if exists:
        import secrets
        code = f"{prefix}{seq:05d}{secrets.token_hex(2).upper()}"
    return code


def _load_order(db, order_id: int) -> Order | None:
    return db.execute(
        select(Order).options(
            joinedload(Order.customer),
            joinedload(Order.shipper).joinedload(Shipper.user),
            joinedload(Order.tracking_history),
        ).where(Order.id == order_id)
    ).unique().scalar_one_or_none()


@router.get("", response_model=PaginatedResponse[OrderListOut])
def list_orders(db: DbSession, current_user: RequireAnyAuth, page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100), status: str | None = None, shipper_id: int | None = None, customer_id: int | None = None, priority: str | None = None, search: str | None = None):
    stmt = select(Order).options(joinedload(Order.customer), joinedload(Order.shipper).joinedload(Shipper.user))
    count_stmt = select(func.count()).select_from(Order)
    if current_user.role == UserRole.SHIPPER:
        shipper = db.execute(select(Shipper).where(Shipper.user_id == current_user.id)).scalar_one_or_none()
        if not shipper:
            return PaginatedResponse(items=[], total=0, page=page, page_size=page_size, pages=0)
        stmt = stmt.where(Order.shipper_id == shipper.id)
        count_stmt = count_stmt.where(Order.shipper_id == shipper.id)
    if status:
        try:
            st = OrderStatus(status)
            stmt = stmt.where(Order.status == st)
            count_stmt = count_stmt.where(Order.status == st)
        except ValueError:
            pass
    if shipper_id is not None and current_user.role != UserRole.SHIPPER:
        stmt = stmt.where(Order.shipper_id == shipper_id)
        count_stmt = count_stmt.where(Order.shipper_id == shipper_id)
    if customer_id is not None:
        stmt = stmt.where(Order.customer_id == customer_id)
        count_stmt = count_stmt.where(Order.customer_id == customer_id)
    if priority:
        try:
            pr = OrderPriority(priority)
            stmt = stmt.where(Order.priority == pr)
            count_stmt = count_stmt.where(Order.priority == pr)
        except ValueError:
            pass
    if search:
        like = f"%{search}%"
        stmt = stmt.where((Order.order_code.ilike(like)) | (Order.delivery_address.ilike(like)) | (Order.package_description.ilike(like)))
        count_stmt = count_stmt.where((Order.order_code.ilike(like)) | (Order.delivery_address.ilike(like)) | (Order.package_description.ilike(like)))
    total = db.execute(count_stmt).scalar() or 0
    stmt = stmt.order_by(Order.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    items = db.execute(stmt).unique().scalars().all()
    pages = (total + page_size - 1) // page_size if page_size else 0
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(body: OrderCreate, db: DbSession, current_user: RequireAdminOrStaff):
    customer = db.get(Customer, body.customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Khách hàng không tồn tại")
    order_code = _generate_order_code(db)
    order = Order(
        order_code=order_code, customer_id=body.customer_id, created_by=current_user.id,
        pickup_address=body.pickup_address, pickup_contact_name=body.pickup_contact_name, pickup_contact_phone=body.pickup_contact_phone,
        delivery_address=body.delivery_address, delivery_contact_name=body.delivery_contact_name, delivery_contact_phone=body.delivery_contact_phone,
        package_description=body.package_description, weight_kg=body.weight_kg,
        cod_amount=body.cod_amount or Decimal("0"), shipping_fee=body.shipping_fee or Decimal("0"),
        priority=OrderPriority(body.priority.value), notes=body.notes, status=OrderStatus.PENDING,
    )
    db.add(order)
    db.flush()
    db.add(OrderTracking(order_id=order.id, status=OrderStatus.PENDING.value, note="Đơn hàng được tạo", created_by=current_user.id))
    db.commit()
    return _load_order(db, order.id)


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: DbSession, current_user: RequireAnyAuth):
    order = _load_order(db, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đơn hàng")
    if current_user.role == UserRole.SHIPPER:
        shipper = db.execute(select(Shipper).where(Shipper.user_id == current_user.id)).scalar_one_or_none()
        if not shipper or order.shipper_id != shipper.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Không có quyền xem đơn này")
    return order


@router.patch("/{order_id}", response_model=OrderOut)
def update_order(order_id: int, body: OrderUpdate, db: DbSession, current_user: RequireAdminOrStaff):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đơn hàng")
    if order.status in (OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.FAILED):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Không thể chỉnh sửa đơn hàng đã kết thúc")
    data = body.model_dump(exclude_unset=True)
    if "priority" in data and data["priority"] is not None:
        data["priority"] = OrderPriority(data["priority"].value)
    for k, v in data.items():
        setattr(order, k, v)
    db.commit()
    return _load_order(db, order_id)


@router.post("/{order_id}/assign", response_model=OrderOut)
def assign_shipper(order_id: int, body: OrderAssign, db: DbSession, current_user: RequireAdminOrStaff):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đơn hàng")
    if order.status not in (OrderStatus.CONFIRMED, OrderStatus.PENDING, OrderStatus.ASSIGNED):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Không thể phân công khi đơn đang ở trạng thái {order.status.value}")
    shipper = db.get(Shipper, body.shipper_id)
    if not shipper:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Shipper không tồn tại")
    if shipper.status == ShipperStatus.OFFLINE:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Shipper đang offline")
    old_shipper_id = order.shipper_id
    order.shipper_id = shipper.id
    order.assigned_at = datetime.now(timezone.utc)
    if order.status == OrderStatus.PENDING:
        order.status = OrderStatus.CONFIRMED
        db.add(OrderTracking(order_id=order.id, status=OrderStatus.CONFIRMED.value, note="Tự động xác nhận khi phân công", created_by=current_user.id))
    if order.status in (OrderStatus.CONFIRMED, OrderStatus.ASSIGNED) or can_transition(order.status, OrderStatus.ASSIGNED):
        order.status = OrderStatus.ASSIGNED
        db.add(OrderTracking(order_id=order.id, status=OrderStatus.ASSIGNED.value, note=f"Phân công shipper #{shipper.id} ({shipper.code})", created_by=current_user.id))
    if old_shipper_id and old_shipper_id != shipper.id:
        old = db.get(Shipper, old_shipper_id)
        if old and old.current_orders_count > 0:
            old.current_orders_count -= 1
    shipper.current_orders_count += 1
    if shipper.status == ShipperStatus.AVAILABLE:
        shipper.status = ShipperStatus.BUSY
    db.commit()
    return _load_order(db, order_id)


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: int, body: OrderStatusUpdate, db: DbSession, current_user: RequireAnyAuth):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đơn hàng")
    new_status = OrderStatus(body.status.value)
    if current_user.role == UserRole.SHIPPER:
        shipper = db.execute(select(Shipper).where(Shipper.user_id == current_user.id)).scalar_one_or_none()
        if not shipper or order.shipper_id != shipper.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Không có quyền")
        if new_status not in {OrderStatus.PICKED_UP, OrderStatus.IN_TRANSIT, OrderStatus.DELIVERED, OrderStatus.FAILED}:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Shipper chỉ được cập nhật trạng thái lấy hàng / đang giao / giao thành công / thất bại")
    if not can_transition(order.status, new_status):
        allowed = [s.value for s in get_allowed_next_statuses(order.status)]
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Không thể chuyển từ '{order.status.value}' sang '{new_status.value}'. Cho phép: {allowed}")
    order.status = new_status
    now = datetime.now(timezone.utc)
    if new_status == OrderStatus.PICKED_UP:
        order.picked_up_at = now
    elif new_status == OrderStatus.DELIVERED:
        order.delivered_at = now
        if order.shipper_id:
            s = db.get(Shipper, order.shipper_id)
            if s:
                if s.current_orders_count > 0:
                    s.current_orders_count -= 1
                if s.current_orders_count == 0:
                    s.status = ShipperStatus.AVAILABLE
    elif new_status in (OrderStatus.CANCELLED, OrderStatus.FAILED):
        if new_status == OrderStatus.CANCELLED:
            order.cancelled_at = now
        if order.shipper_id:
            s = db.get(Shipper, order.shipper_id)
            if s and s.current_orders_count > 0:
                s.current_orders_count -= 1
                if s.current_orders_count == 0:
                    s.status = ShipperStatus.AVAILABLE
    db.add(OrderTracking(order_id=order.id, status=new_status.value, note=body.note, location=body.location, created_by=current_user.id))
    db.commit()
    return _load_order(db, order_id)


@router.get("/{order_id}/tracking", response_model=list[TrackingOut])
def get_tracking(order_id: int, db: DbSession, current_user: RequireAnyAuth):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đơn hàng")
    if current_user.role == UserRole.SHIPPER:
        shipper = db.execute(select(Shipper).where(Shipper.user_id == current_user.id)).scalar_one_or_none()
        if not shipper or order.shipper_id != shipper.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Không có quyền")
    return db.execute(select(OrderTracking).where(OrderTracking.order_id == order_id).order_by(OrderTracking.created_at.asc())).scalars().all()


@router.get("/{order_id}/allowed-statuses", response_model=list[str])
def allowed_statuses(order_id: int, db: DbSession, _: RequireAnyAuth):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy đơn hàng")
    return [s.value for s in get_allowed_next_statuses(order.status)]
