from datetime import datetime, timezone
from fastapi import APIRouter
from sqlalchemy import func, select, and_
from app.api.deps import DbSession, RequireAdminOrStaff
from app.models.customer import Customer
from app.models.order import Order, OrderStatus
from app.models.shipper import Shipper, ShipperStatus
from app.schemas.dashboard import DashboardStats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(db: DbSession, _: RequireAdminOrStaff):
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    total_orders = db.execute(select(func.count()).select_from(Order)).scalar() or 0
    pending_orders = db.execute(select(func.count()).select_from(Order).where(Order.status == OrderStatus.PENDING)).scalar() or 0
    in_transit_orders = db.execute(select(func.count()).select_from(Order).where(Order.status.in_([OrderStatus.ASSIGNED, OrderStatus.PICKED_UP, OrderStatus.IN_TRANSIT]))).scalar() or 0
    delivered_today = db.execute(select(func.count()).select_from(Order).where(and_(Order.status == OrderStatus.DELIVERED, Order.delivered_at >= today_start))).scalar() or 0
    failed_orders = db.execute(select(func.count()).select_from(Order).where(Order.status == OrderStatus.FAILED)).scalar() or 0
    cancelled_orders = db.execute(select(func.count()).select_from(Order).where(Order.status == OrderStatus.CANCELLED)).scalar() or 0
    total_shippers = db.execute(select(func.count()).select_from(Shipper)).scalar() or 0
    available_shippers = db.execute(select(func.count()).select_from(Shipper).where(Shipper.status == ShipperStatus.AVAILABLE)).scalar() or 0
    total_customers = db.execute(select(func.count()).select_from(Customer)).scalar() or 0
    cod_today = db.execute(select(func.coalesce(func.sum(Order.cod_amount), 0)).select_from(Order).where(and_(Order.status == OrderStatus.DELIVERED, Order.delivered_at >= today_start))).scalar() or 0
    fee_today = db.execute(select(func.coalesce(func.sum(Order.shipping_fee), 0)).select_from(Order).where(and_(Order.status == OrderStatus.DELIVERED, Order.delivered_at >= today_start))).scalar() or 0
    return DashboardStats(
        total_orders=total_orders, pending_orders=pending_orders, in_transit_orders=in_transit_orders,
        delivered_today=delivered_today, failed_orders=failed_orders, cancelled_orders=cancelled_orders,
        total_shippers=total_shippers, available_shippers=available_shippers, total_customers=total_customers,
        total_cod_today=float(cod_today), total_shipping_fee_today=float(fee_today),
    )
