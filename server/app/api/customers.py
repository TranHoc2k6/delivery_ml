from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from app.api.deps import DbSession, RequireAdminOrStaff
from app.models.customer import Customer
from app.schemas.common import Message, PaginatedResponse
from app.schemas.customer import CustomerCreate, CustomerOut, CustomerUpdate

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("", response_model=PaginatedResponse[CustomerOut])
def list_customers(db: DbSession, _: RequireAdminOrStaff, page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100), search: str | None = None, city: str | None = None):
    stmt = select(Customer)
    count_stmt = select(func.count()).select_from(Customer)
    if search:
        like = f"%{search}%"
        stmt = stmt.where((Customer.name.ilike(like)) | (Customer.phone.ilike(like)) | (Customer.email.ilike(like)))
        count_stmt = count_stmt.where((Customer.name.ilike(like)) | (Customer.phone.ilike(like)) | (Customer.email.ilike(like)))
    if city:
        stmt = stmt.where(Customer.city.ilike(f"%{city}%"))
        count_stmt = count_stmt.where(Customer.city.ilike(f"%{city}%"))
    total = db.execute(count_stmt).scalar() or 0
    stmt = stmt.order_by(Customer.id.desc()).offset((page - 1) * page_size).limit(page_size)
    items = db.execute(stmt).scalars().all()
    pages = (total + page_size - 1) // page_size if page_size else 0
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("", response_model=CustomerOut, status_code=status.HTTP_201_CREATED)
def create_customer(body: CustomerCreate, db: DbSession, _: RequireAdminOrStaff):
    customer = Customer(**body.model_dump())
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(customer_id: int, db: DbSession, _: RequireAdminOrStaff):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy khách hàng")
    return customer


@router.patch("/{customer_id}", response_model=CustomerOut)
def update_customer(customer_id: int, body: CustomerUpdate, db: DbSession, _: RequireAdminOrStaff):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy khách hàng")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(customer, k, v)
    db.commit()
    db.refresh(customer)
    return customer


@router.delete("/{customer_id}", response_model=Message)
def delete_customer(customer_id: int, db: DbSession, _: RequireAdminOrStaff):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy khách hàng")
    try:
        db.delete(customer)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Không thể xóa khách hàng vì còn đơn hàng liên quan")
    return Message(message="Đã xóa khách hàng")
