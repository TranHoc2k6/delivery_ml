from datetime import datetime
from enum import Enum
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.user import UserOut


class ShipperStatusEnum(str, Enum):
    AVAILABLE = "available"
    BUSY = "busy"
    OFFLINE = "offline"


class ShipperCreate(BaseModel):
    code: str = Field(min_length=2, max_length=20)
    vehicle_type: str | None = Field(default=None, max_length=50)
    vehicle_plate: str | None = Field(default=None, max_length=20)
    status: ShipperStatusEnum = ShipperStatusEnum.AVAILABLE
    notes: str | None = None
    email: str
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=150)
    phone: str | None = Field(default=None, max_length=20)


class ShipperUpdate(BaseModel):
    vehicle_type: str | None = Field(default=None, max_length=50)
    vehicle_plate: str | None = Field(default=None, max_length=20)
    status: ShipperStatusEnum | None = None
    notes: str | None = None
    full_name: str | None = Field(default=None, min_length=1, max_length=150)
    phone: str | None = Field(default=None, max_length=20)
    is_active: bool | None = None


class ShipperOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    code: str
    vehicle_type: str | None
    vehicle_plate: str | None
    status: ShipperStatusEnum
    current_orders_count: int
    notes: str | None
    created_at: datetime
    updated_at: datetime
    user: UserOut | None = None
