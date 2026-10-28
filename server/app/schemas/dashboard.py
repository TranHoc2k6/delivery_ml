from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_orders: int
    pending_orders: int
    in_transit_orders: int
    delivered_today: int
    failed_orders: int
    cancelled_orders: int
    total_shippers: int
    available_shippers: int
    total_customers: int
    total_cod_today: float
    total_shipping_fee_today: float
