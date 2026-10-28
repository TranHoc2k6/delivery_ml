import enum
from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, Enum, ForeignKey, Numeric, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    ASSIGNED = "assigned"
    PICKED_UP = "picked_up"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    FAILED = "failed"
    CANCELLED = "cancelled"


class OrderPriority(str, enum.Enum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"
    URGENT = "urgent"


class Order(Base):
    __tablename__ = "orders"
    __table_args__ = (UniqueConstraint("order_code", name="uq_orders_order_code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    order_code: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id", ondelete="RESTRICT"), nullable=False, index=True)
    shipper_id: Mapped[int | None] = mapped_column(ForeignKey("shippers.id", ondelete="SET NULL"), nullable=True, index=True)
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    pickup_address: Mapped[str] = mapped_column(Text, nullable=False)
    pickup_contact_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    pickup_contact_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    delivery_address: Mapped[str] = mapped_column(Text, nullable=False)
    delivery_contact_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    delivery_contact_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    package_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    weight_kg: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    cod_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0, nullable=False)
    shipping_fee: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0, nullable=False)
    status: Mapped[OrderStatus] = mapped_column(
        Enum(OrderStatus, name="order_status", values_callable=lambda x: [e.value for e in x]),
        nullable=False, default=OrderStatus.PENDING, index=True,
    )
    priority: Mapped[OrderPriority] = mapped_column(
        Enum(OrderPriority, name="order_priority", values_callable=lambda x: [e.value for e in x]),
        nullable=False, default=OrderPriority.NORMAL,
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    assigned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    picked_up_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    customer: Mapped["Customer"] = relationship("Customer", back_populates="orders")
    shipper: Mapped["Shipper | None"] = relationship("Shipper", back_populates="orders")
    created_by_user: Mapped["User | None"] = relationship("User", back_populates="created_orders", foreign_keys=[created_by])
    tracking_history: Mapped[list["OrderTracking"]] = relationship(
        "OrderTracking", back_populates="order", order_by="OrderTracking.created_at", cascade="all, delete-orphan",
    )
