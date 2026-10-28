from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import api_router
from app.config import get_settings
from app.database import check_db_connection

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title=settings.app_name, description="DeliverMS - Hệ thống quản lý giao hàng", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins_list, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(api_router)


@app.get("/health")
def health():
    db_ok = check_db_connection()
    return {"status": "ok" if db_ok else "degraded", "app": settings.app_name, "env": settings.app_env, "database": "connected" if db_ok else "disconnected"}


@app.get("/")
def root():
    return {"message": f"Welcome to {settings.app_name} API", "docs": "/docs", "health": "/health"}
