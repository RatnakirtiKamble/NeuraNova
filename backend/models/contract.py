from sqlalchemy import Column, Integer, String, ForeignKey, JSON, Float
from sqlalchemy.orm import relationship
from db import Base

from schemas import ContractStatus


from sqlalchemy import Column, Integer, String, ForeignKey, JSON, Float
from sqlalchemy.orm import relationship
from db import Base

from schemas import ContractStatus


class Contract(Base):
    __tablename__ = "contracts"

    id = Column(Integer, primary_key=True, index=True)

    employer_id = Column(Integer, ForeignKey("users.id"))
    worker_id = Column(Integer, ForeignKey("users.id"))

    contract_address = Column(String, unique=True) 
    objective = Column(String, nullable=False)
    
    payout_amount = Column(Float, nullable=False, default=0.0)
    paid_amount = Column(Float, nullable=False, default=0.0)
    status = Column(String, default=ContractStatus.PENDING)
    
    employer = relationship("User", foreign_keys=[employer_id], back_populates="contracts_as_employer")
    worker = relationship("User", foreign_keys=[worker_id], back_populates="contracts_as_worker")





