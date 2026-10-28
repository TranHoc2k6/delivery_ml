from datetime import datetime
from decimal import Decimal
from enum import Enum
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.customer import CustomerOut
from app.schemas.shipper import ShipperOut
from app.schemas.tracking import TrackingOut


class OrderStatusEnum(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    ASSIGNED = "assigned"
    PICKED_UP = "picked_up"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    FAILED = "failed"
    CANCELLED = "cancelled"


class OrderPriorityEnum(str, Enum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"
    URGENT = "urgent"


class OrderCreate(BaseModel):
    customer_id: int
    pickup_address: str = Field(min_length=1)
    pickup_contact_name: str | None = Field(default=None, max_length=100)
    pickup_contact_phone: str | None = Field(default=None, max_length=20)
    delivery_address: str = Field(min_length=1)
    delivery_contact_name: str | None = Field(default=None, max_length=100)
    delivery_contact_phone: str | None = Field(default=None, max_length=20)
    package_description: str | None = None
    weight_kg: Decimal | None = Field(default=None, ge=0)
    cod_amount: Decimal = Field(default=Decimal("0"), ge=0)
    shipping_fee: Decimal = Field(default=Decimal("0"), ge=0)
    priority: OrderPriorityEnum = OrderPriorityEnum.NORMAL
    notes: str | None = None


class OrderUpdate(BaseModel):
    pickup_address: str | None = None
    pickup_contact_name: str | None = Field(default=None, max_length=100)
    pickup_contact_phone: str | None = Field(default=None, max_length=20)
    delivery_address: str | None = None
    delivery_contact_name: str | None = Field(default=None, max_length=100)
    delivery_contact_phone: str | None = Field(default=None, max_length=20)
    package_description: str | None = None
    weight_kg: Decimal | None = Field(default=None, ge=0)
    cod_amount: Decimal | None = Field(default=None, ge=0)
    shipping_fee: Decimal | None = Field(default=None, ge=0)
    priority: OrderPriorityEnum | None = None
    notes: str | None = None


class OrderAssign(BaseModel):
    shipper_id: int


class OrderStatusUpdate(BaseModel):
    status: OrderStatusEnum
    note: str | None = None
    location: str | None = Field(default=None, max_length=255)


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_code: str
    customer_id: int
    shipper_id: int | None
    created_by: int | None
    pickup_address: str
    pickup_contact_name: str | None
    pickup_contact_phone: str | None
    delivery_address: str
    delivery_contact_name: str | None
    delivery_contact_phone: str | None
    package_description: str | None
    weight_kg: Decimal | None
    cod_amount: Decimal
    shipping_fee: Decimal
    status: OrderStatusEnum
    priority: OrderPriorityEnum
    notes: str | None
    assigned_at: datetime | None
    picked_up_at: datetime | None
    delivered_at: datetime | None
    cancelled_at: datetime | None
    created_at: datetime
    updated_at: datetime
    customer: CustomerOut | None = None
    shipper: ShipperOut | None = None
    tracking_history: list[TrackingOut] | None = None


class OrderListOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_code: str
    customer_id: int
    shipper_id: int | None
    status: OrderStatusEnum
    priority: OrderPriorityEnum
    cod_amount: Decimal
    shipping_fee: Decimal
    delivery_address: str
    created_at: datetime
    customer: CustomerOut | None = None
    shipper: ShipperOut | None = None
