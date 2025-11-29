from sqlalchemy import Column, Integer, String, Float, ForeignKey, Date, Enum
from sqlalchemy.orm import relationship
from db import Base

from schemas import MilestoneTypeEnum, MilestoneStatusEnum

class Milestone(Base):
    __tablename__ = "milestones"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job.id"))

    due_date = Column(Date, nullable=False)
    description = Column(String, nullable=False)
    type = Column(Enum(MilestoneTypeEnum), nullable=False) 
    status = Column(Enum(MilestoneStatusEnum), default=MilestoneStatusEnum.Pending)
    payout_amount = Column(Float, nullable=False, default=0.0)

    job = relationship("Job", back_populates="milestones")



