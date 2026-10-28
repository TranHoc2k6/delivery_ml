from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import joinedload
from app.api.deps import DbSession, RequireAdminOrStaff
from app.core.security import hash_password
from app.models.shipper import Shipper, ShipperStatus
from app.models.user import User, UserRole
from app.schemas.common import Message, PaginatedResponse
from app.schemas.shipper import ShipperCreate, ShipperOut, ShipperUpdate

router = APIRouter(prefix="/shippers", tags=["Shippers"])


@router.get("", response_model=PaginatedResponse[ShipperOut])
def list_shippers(db: DbSession, _: RequireAdminOrStaff, page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100), status: str | None = None, search: str | None = None):
    stmt = select(Shipper).options(joinedload(Shipper.user))
    count_stmt = select(func.count()).select_from(Shipper)
    if status:
        try:
            st = ShipperStatus(status)
            stmt = stmt.where(Shipper.status == st)
            count_stmt = count_stmt.where(Shipper.status == st)
        except ValueError:
            pass
    if search:
        like = f"%{search}%"
        stmt = stmt.join(User).where((Shipper.code.ilike(like)) | (User.full_name.ilike(like)) | (User.phone.ilike(like)))
        count_stmt = count_stmt.join(User).where((Shipper.code.ilike(like)) | (User.full_name.ilike(like)) | (User.phone.ilike(like)))
    total = db.execute(count_stmt).scalar() or 0
    stmt = stmt.order_by(Shipper.id.desc()).offset((page - 1) * page_size).limit(page_size)
    items = db.execute(stmt).unique().scalars().all()
    pages = (total + page_size - 1) // page_size if page_size else 0
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("", response_model=ShipperOut, status_code=status.HTTP_201_CREATED)
def create_shipper(body: ShipperCreate, db: DbSession, _: RequireAdminOrStaff):
    existing_user = db.execute(select(User).where(User.email == body.email)).scalar_one_or_none()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email đã tồn tại")
    existing_code = db.execute(select(Shipper).where(Shipper.code == body.code)).scalar_one_or_none()
    if existing_code:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Mã shipper đã tồn tại")
    user = User(email=body.email, hashed_password=hash_password(body.password), full_name=body.full_name, phone=body.phone, role=UserRole.SHIPPER, is_active=True)
    db.add(user)
    db.flush()
    shipper = Shipper(user_id=user.id, code=body.code, vehicle_type=body.vehicle_type, vehicle_plate=body.vehicle_plate, status=ShipperStatus(body.status.value), notes=body.notes)
    db.add(shipper)
    db.commit()
    shipper = db.execute(select(Shipper).options(joinedload(Shipper.user)).where(Shipper.id == shipper.id)).unique().scalar_one()
    return shipper


@router.get("/{shipper_id}", response_model=ShipperOut)
def get_shipper(shipper_id: int, db: DbSession, _: RequireAdminOrStaff):
    shipper = db.execute(select(Shipper).options(joinedload(Shipper.user)).where(Shipper.id == shipper_id)).unique().scalar_one_or_none()
    if not shipper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy shipper")
    return shipper


@router.patch("/{shipper_id}", response_model=ShipperOut)
def update_shipper(shipper_id: int, body: ShipperUpdate, db: DbSession, _: RequireAdminOrStaff):
    shipper = db.execute(select(Shipper).options(joinedload(Shipper.user)).where(Shipper.id == shipper_id)).unique().scalar_one_or_none()
    if not shipper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy shipper")
    data = body.model_dump(exclude_unset=True)
    user_fields = {}
    if "full_name" in data:
        user_fields["full_name"] = data.pop("full_name")
    if "phone" in data:
        user_fields["phone"] = data.pop("phone")
    if "is_active" in data:
        user_fields["is_active"] = data.pop("is_active")
    for k, v in data.items():
        if k == "status" and v is not None:
            setattr(shipper, k, ShipperStatus(v.value if hasattr(v, "value") else v))
        else:
            setattr(shipper, k, v)
    if user_fields and shipper.user:
        for k, v in user_fields.items():
            setattr(shipper.user, k, v)
    db.commit()
    db.refresh(shipper)
    return shipper


@router.delete("/{shipper_id}", response_model=Message)
def deactivate_shipper(shipper_id: int, db: DbSession, _: RequireAdminOrStaff):
    shipper = db.get(Shipper, shipper_id)
    if not shipper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy shipper")
    shipper.status = ShipperStatus.OFFLINE
    if shipper.user:
        shipper.user.is_active = False
    db.commit()
    return Message(message="Đã vô hiệu hóa shipper")
