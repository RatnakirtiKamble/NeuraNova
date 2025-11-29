"""
Application Schemas

Pydantic models for request/response validation in the application API.
Defines data structures for worker applications, status updates, and responses.

Classes:
    ApplicationStatusEnum: Enum for application status values
    WorkerApplicationBase: Base model for application data
    WorkerApplicationCreate: Schema for creating new applications
    ApplicationStatusUpdate: Schema for updating application status
    WorkerApplicationResponse: Schema for application responses
    WorkerAcceptedApplicationResponse: Extended response for accepted applications
"""

from pydantic import BaseModel
from enum import Enum
from typing import Optional

class ApplicationStatusEnum(str, Enum):
    """Enumeration of application status values."""
    PENDING = "PENDING"
    REJECTED = "REJECTED"
    ACCEPTED = "ACCEPTED"

class WorkerApplicationBase(BaseModel):
    """Base model for worker application data."""
    proposal: str

class WorkerApplicationCreate(WorkerApplicationBase):
    """
    Schema for creating a new worker application.
    
    Attributes:
        job_id: ID of the job being applied for
        proposal: Worker's proposal text
    """
    job_id: int
    proposal: str

class ApplicationStatusUpdate(BaseModel):
    """
    Schema for updating application status.
    
    Attributes:
        status: New status to set for the application
    """
    status: ApplicationStatusEnum

class WorkerApplicationResponse(WorkerApplicationBase):
    """
    Schema for application response data.
    
    Attributes:
        id: Application ID
        job_id: ID of the job
        worker_id: ID of the worker
        worker_name: Name of the worker (optional)
        wallet_address: Worker's wallet address (optional)
        status: Current application status
        proposal: Worker's proposal text
    """
    id: int
    job_id: int
    worker_id: int
    worker_name: Optional[str] = None
    status: ApplicationStatusEnum
    proposal: str

    class Config:
        orm_mode = True

class WorkerAcceptedApplicationResponse(WorkerApplicationResponse):
    """
    Extended response schema for accepted applications.
    
    Includes additional job details and milestone information
    for applications that have been accepted.
    
    Attributes:
        contract_address: Blockchain contract address
        objective: Job objective
        description: Job description
        payout_amount: Total payout amount
        due_date: Project due date
        milestones: List of project milestones
        github_link: GitHub repository link
    """
    contract_address: Optional[str] = None
    objective: Optional[str] = None
    description: Optional[str] = None
    payout_amount: Optional[float] = None
    status: ApplicationStatusEnum = ApplicationStatusEnum.ACCEPTED
    proposal: str
    due_date: Optional[str] = None
    milestones: Optional[list] = []
    github_link: Optional[str] = None

    class Config:
        orm_mode = True
