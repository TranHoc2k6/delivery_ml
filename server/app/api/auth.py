from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from app.api.deps import CurrentUser, DbSession
from app.config import get_settings
from app.core.security import create_access_token, verify_password
from app.models.user import User
from app.schemas.auth import LoginRequest, Token
from app.schemas.user import UserOut

router = APIRouter(prefix="/auth", tags=["Authentication"])
settings = get_settings()


@router.post("/login", response_model=Token)
def login(db: DbSession, form_data: OAuth2PasswordRequestForm = Depends()):
    stmt = select(User).where(User.email == form_data.username)
    user = db.execute(stmt).scalar_one_or_none()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email hoặc mật khẩu không đúng", headers={"WWW-Authenticate": "Bearer"})
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản đã bị vô hiệu hóa")
    access_token = create_access_token(subject=user.id, extra_claims={"role": user.role.value})
    return Token(access_token=access_token, token_type="bearer", expires_in=settings.access_token_expire_minutes * 60)


@router.post("/login/json", response_model=Token)
def login_json(body: LoginRequest, db: DbSession):
    stmt = select(User).where(User.email == body.email)
    user = db.execute(stmt).scalar_one_or_none()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email hoặc mật khẩu không đúng")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản đã bị vô hiệu hóa")
    access_token = create_access_token(subject=user.id, extra_claims={"role": user.role.value})
    return Token(access_token=access_token, token_type="bearer", expires_in=settings.access_token_expire_minutes * 60)


@router.get("/me", response_model=UserOut)
def get_me(current_user: CurrentUser):
    return current_user
