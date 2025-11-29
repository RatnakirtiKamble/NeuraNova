"""
Application Model

Defines the database model for worker applications to jobs.
Handles the relationship between workers, jobs, and application status tracking.

Classes:
    ApplicationStatus: Enum for application states (PENDING, REJECTED, ACCEPTED)
    WorkerApplication: SQLAlchemy model for worker job applications
"""

from sqlalchemy import Column, Integer, ForeignKey, String, Enum, Boolean
from sqlalchemy.orm import relationship
from db import Base
from enum import Enum as PyEnum

class ApplicationStatus(str, PyEnum):
    """Enumeration of possible application statuses."""
    PENDING = "PENDING"
    REJECTED = "REJECTED"
    ACCEPTED = "ACCEPTED"

class WorkerApplication(Base):
    """
    Database model for worker applications to jobs.
    
    Represents a freelancer's application to a specific job posting,
    including their proposal, status, and associated contract information.
    
    Attributes:
        id: Primary key identifier
        job_id: Foreign key reference to the job being applied for
        worker_id: Foreign key reference to the worker applying
        status: Current application status (PENDING, REJECTED, ACCEPTED)
        proposal: Worker's proposal text explaining their approach
        contract_address: Blockchain contract address for accepted applications
        github_link: Optional GitHub repository link for the project
    """
    __tablename__ = "worker_applications"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job.id"))
    worker_id = Column(Integer, ForeignKey("users.id"))
    status = Column(Enum(ApplicationStatus), default=ApplicationStatus.PENDING)
    proposal = Column(String, nullable=False)

    job = relationship("Job", back_populates="applications")
    worker = relationship("User")

