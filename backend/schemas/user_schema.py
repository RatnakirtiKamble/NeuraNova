from pydantic import BaseModel, EmailStr, validator
from typing import Optional
from enum import Enum
import re 

class RoleEnum(str, Enum):
    worker = "worker"
    employer = "employer"

class UserBase(BaseModel):
    username: str
    email: EmailStr
    role: RoleEnum
    bio: str
    skills: Optional[list[str]] = None
    upi_id: Optional[list[str]] = None


class UserCreate(UserBase):
    password: str  

    @validator("password")
    def validate_password(cls, value):
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if not re.search(r"[A-Z]", value):
            raise ValueError("Password must contain at least one uppercase letter")
        if not re.search(r"[a-z]", value):
            raise ValueError("Password must contain at least one lowercase letter")
        if not re.search(r"[0-9]", value):
            raise ValueError("Password must contain at least one digit")
        if not re.search(r"[@$!%*?&]", value):
            raise ValueError("Password must contain at least one special character (@$!%*?&)")
        return value

class UserAddUPI(UserBase):
    upi_id: str  

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True
