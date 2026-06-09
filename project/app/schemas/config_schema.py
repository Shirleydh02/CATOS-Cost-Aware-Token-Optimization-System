from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SystemConfigCreate(BaseModel):
    token_price: float
    max_request_cost: float
    max_concurrent_requests: int


class SystemConfigResponse(BaseModel):
    id: int
    token_price: float
    max_request_cost: float
    max_concurrent_requests: int
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True