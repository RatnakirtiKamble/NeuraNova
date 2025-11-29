from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from db import Base

from schemas import RoleEnum

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    bio = Column(String, nullable=True)
    skills = Column(JSON, nullable=True)  
    role = Column(Enum(RoleEnum), nullable=False) 
    upi_id = Column(String, nullable=True)
    
    contracts_as_employer = relationship(
        "Contract", foreign_keys="Contract.employer_id", back_populates="employer"
    )
    contracts_as_worker = relationship(
        "Contract", foreign_keys="Contract.worker_id", back_populates="worker"
    )

    jobs_as_employer = relationship(
        "Job", back_populates="employer", cascade="all, delete-orphan"
    )
    

