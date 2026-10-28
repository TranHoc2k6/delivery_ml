from datetime import datetime
from pydantic import BaseModel, ConfigDict


class TrackingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_id: int
    status: str
    note: str | None
    location: str | None
    created_by: int | None
    created_at: datetime
