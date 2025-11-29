from sqlalchemy import Column, Integer, String, ForeignKey, JSON, Float, Enum, Date
from sqlalchemy.orm import relationship
from db import Base


from schemas import JobStatusEnum


class Job(Base):
    __tablename__ = "job"

    id = Column(Integer, primary_key=True, index=True)
    employer_id = Column(Integer, ForeignKey("users.id"))
    objective = Column(String, nullable=False)
    payout_amount = Column(Float, nullable=False, default=0.0)
    category = Column(String, nullable=False)
    description = Column(String, nullable=False)
    status = Column(Enum(JobStatusEnum), default=JobStatusEnum.PENDING)
    due_date = Column(Date, nullable=False)

    employer = relationship("User", foreign_keys=[employer_id], back_populates="jobs_as_employer")
    milestones = relationship("Milestone", back_populates="job", cascade="all, delete-orphan")
    applications = relationship("WorkerApplication", back_populates="job", cascade="all, delete-orphan")
    


    

    


    