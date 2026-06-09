"""Pydantic request/response schemas."""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from .user_schema import UserCreate, UserResponse
from .request_schema import RequestCreate, RequestResponse
from .config_schema import SystemConfigCreate, SystemConfigResponse

class UserCreate(BaseModel):
    username: str
    api_key: str
    role: Optional[str] = "client"


class UserResponse(BaseModel):
    id: int
    username: str
    role: str

    class Config:
        from_attributes = True


class RequestCreate(BaseModel):
    user_id: int
    prompt: str


class RequestResponse(BaseModel):
    id: int
    user_id: int
    prompt: str
    scheduling_decision: Optional[str]

    class Config:
        from_attributes = True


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
