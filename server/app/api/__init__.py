from fastapi import APIRouter
from app.api import auth, customers, dashboard, orders, shippers, users

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(customers.router)
api_router.include_router(shippers.router)
api_router.include_router(orders.router)
api_router.include_router(dashboard.router)
