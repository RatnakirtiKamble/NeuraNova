from pydantic import BaseModel, ConfigDict
from typing import List
from datetime import date
from enum import Enum
from schemas.milestone_schema import MilestoneResponse

class JobStatusEnum(str, Enum):
    PENDING = "PENDING"
    ONGOING = "ONGOING"
    COMPLETED = "COMPLETED"

class JobBase(BaseModel):
    objective: str
    description: str
    payout_amount: float

class JobCreate(JobBase):
    category: str
    due_date: date

class JobResponse(JobBase):
    id: int
    employer_id: int
    category: str
    due_date: date
    status: JobStatusEnum
    milestones: List[MilestoneResponse] = []

    model_config = ConfigDict(from_attributes=True)
