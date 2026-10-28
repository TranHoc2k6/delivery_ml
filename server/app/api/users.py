from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from app.api.deps import DbSession, RequireAdmin, RequireAdminOrStaff
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.schemas.common import Message, PaginatedResponse
from app.schemas.user import UserCreate, UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("", response_model=PaginatedResponse[UserOut])
def list_users(db: DbSession, _: RequireAdminOrStaff, page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100), role: str | None = None, is_active: bool | None = None, search: str | None = None):
    stmt = select(User)
    count_stmt = select(func.count()).select_from(User)
    if role:
        try:
            role_enum = UserRole(role)
            stmt = stmt.where(User.role == role_enum)
            count_stmt = count_stmt.where(User.role == role_enum)
        except ValueError:
            pass
    if is_active is not None:
        stmt = stmt.where(User.is_active == is_active)
        count_stmt = count_stmt.where(User.is_active == is_active)
    if search:
        like = f"%{search}%"
        stmt = stmt.where((User.full_name.ilike(like)) | (User.email.ilike(like)) | (User.phone.ilike(like)))
        count_stmt = count_stmt.where((User.full_name.ilike(like)) | (User.email.ilike(like)) | (User.phone.ilike(like)))
    total = db.execute(count_stmt).scalar() or 0
    stmt = stmt.order_by(User.id.desc()).offset((page - 1) * page_size).limit(page_size)
    items = db.execute(stmt).scalars().all()
    pages = (total + page_size - 1) // page_size if page_size else 0
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size, pages=pages)


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(body: UserCreate, db: DbSession, current_user: RequireAdmin):
    if body.role == UserRole.ADMIN and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chỉ Admin mới có thể tạo tài khoản Admin")
    existing = db.execute(select(User).where(User.email == body.email)).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email đã tồn tại")
    user = User(email=body.email, hashed_password=hash_password(body.password), full_name=body.full_name, phone=body.phone, role=UserRole(body.role.value), is_active=True)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: DbSession, _: RequireAdminOrStaff):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy người dùng")
    return user


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: int, body: UserUpdate, db: DbSession, current_user: RequireAdmin):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy người dùng")
    data = body.model_dump(exclude_unset=True)
    if "password" in data and data["password"]:
        user.hashed_password = hash_password(data.pop("password"))
    if "role" in data and data["role"] is not None:
        user.role = UserRole(data.pop("role").value)
    for k, v in data.items():
        setattr(user, k, v)
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", response_model=Message)
def deactivate_user(user_id: int, db: DbSession, current_user: RequireAdmin):
    if user_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Không thể vô hiệu hóa chính mình")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy người dùng")
    user.is_active = False
    db.commit()
    return Message(message="Đã vô hiệu hóa người dùng")
