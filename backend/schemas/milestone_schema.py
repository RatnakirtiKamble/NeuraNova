from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date
from enum import Enum

class MilestoneTypeEnum(str, Enum):
    Documentation = "Documentation"
    Code = "Code"

class MilestoneStatusEnum(str, Enum):
    Awaiting = "Awaiting"
    Pending = "Pending"
    Completed = "Completed"

class MilestoneBase(BaseModel):
    due_date: date
    description: str
    type: MilestoneTypeEnum
    status: MilestoneStatusEnum = MilestoneStatusEnum.Pending
    payout_amount: float
    paid_amount: float = 0.0

class MilestoneCreate(MilestoneBase):
    pass

class MilestoneResponse(MilestoneBase):
    id: int
    job_id: int

    model_config = ConfigDict(from_attributes=True)
