from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
import re

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    phone_number: str
    api_key: Optional[str] = None
    role: Optional[str] = "client"

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        # Basic international phone number validation (e.g., +1234567890 or 1234567890)
        pattern = re.compile(r"^\+?1?\d{9,15}$")
        if not pattern.match(v):
            raise ValueError("Invalid phone number format")
        return v

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: str) -> str:
        if len(v) < 3:
            raise ValueError("Username must be at least 3 characters")
        return v


class UserResponse(BaseModel):
    id: int
    username: str
    email: Optional[str] = None
    phone_number: Optional[str] = None
    api_key: Optional[str] = None
    role: str

    class Config:
        from_attributes = True

class RegistrationResponse(UserResponse):
    api_key: str