from pydantic import BaseModel
from typing import List, Optional
from schemas.milestone_schema import MilestoneResponse, MilestoneCreate
from enum import Enum

class ContractStatus(str, Enum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class ContractBase(BaseModel):
    objective: str
    payout_amount: float
    contract_address: str

class ContractCreate(ContractBase):
    employer_id: int
    worker_id: int

class ContractResponse(ContractBase):
    id: int
    employer_id: int
    worker_id: int
    contract_address: Optional[str] = None
    paid_amount: float
    status: ContractStatus = ContractStatus.PENDING
    milestones: List[MilestoneResponse] = []

    class Config:
        from_attributes = True
