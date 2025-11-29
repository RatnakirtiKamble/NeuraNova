"""
Contract CRUD Operations

Handles all database operations related to contract management in the SmartPayments platform.
Provides functions for creating, reading, updating, and managing contracts with milestones.

Key Features:
- Contract creation with AI-generated milestones
- Contract status management (unaccepted, pending, completed)
- Milestone tracking and updates
- Worker assignment and contract establishment

Dependencies:
- SQLAlchemy: Database ORM operations
- AI milestone generation for automated milestone creation
- Contract and milestone schemas for data validation
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models import Contract, Milestone, User
from schemas import ContractCreate, ContractResponse, MilestoneCreate, ContractStatus
from LangChainUtils.milestoneGenerator import generate_milestones
import json 

async def get_all_contracts(db: AsyncSession):
    """
    Retrieve all contracts in the system.
    
    Args:
        db: Database session
        
    Returns:
        List of all Contract objects
    """
    result = await db.execute(select(Contract))
    return result.scalars().all()

async def get_available_contracts(db: AsyncSession):
    """
    Get contracts that are UNACCEPTED and have no worker assigned.
    These are the ones workers can accept.
    
    Args:
        db: Database session
        
    Returns:
        List of available Contract objects for workers to accept
    """
    result = await db.execute(
        select(Contract)
        .filter(
            Contract.status == ContractStatus.UNACCEPTED.value,
            Contract.worker_id == None
        )
    )
    return result.scalars().all()

async def get_contracts_by_user(db: AsyncSession, user_id: int):
    """
    Get all contracts associated with a specific user (as employer or worker).
    
    Args:
        db: Database session
        user_id: ID of the user
        
    Returns:
        List of Contract objects where user is either employer or worker
    """
    result = await db.execute(select(Contract).filter(Contract.employer_id == user_id or Contract.worker_id == user_id))
    return result.scalars().all()

async def get_contract(db: AsyncSession, contract_id: int) -> Contract:
    """
    Get a specific contract by its ID.
    
    Args:
        db: Database session
        contract_id: ID of the contract
        
    Returns:
        Contract object if found, None otherwise
    """
    result = await db.execute(select(Contract).filter(Contract.id == contract_id))
    return result.scalars().first()


async def create_contract(db: AsyncSession, payload: ContractCreate) -> Contract:
    """
    Create a new contract between employer and worker.
    """

    db_contract = Contract(
        employer_id=payload.employer_id,
        worker_id=payload.worker_id,
        objective=payload.objective,
        payout_amount=payload.payout_amount,
        contract_address=payload.contract_address,
        paid_amount=0.0,
        status=ContractStatus.PENDING.value
    )

    db.add(db_contract)
    await db.commit()
    await db.refresh(db_contract)
    return db_contract

async def update_contract(db: AsyncSession, contract_id: int, updates: dict) -> Contract:
    """
    Update a contract with new data including milestone management.
    
    This function handles updating contract fields and managing milestones.
    It can add, update, or remove milestones as needed.
    
    Args:
        db: Database session
        contract_id: ID of the contract to update
        updates: Dictionary containing fields to update
        
    Returns:
        Updated Contract object if found, None otherwise
        
    Note:
        Milestone updates are handled specially - existing milestones
        are updated, new ones are added, and removed ones are deleted.
    """
    db_contract = await get_contract(db, contract_id)
    if not db_contract:
        return None

    for key, value in updates.items():
        if key != "milestones":
            setattr(db_contract, key, value)

    if "milestones" in updates:
        new_milestones = updates["milestones"]

        existing_by_id = {m.id: m for m in db_contract.milestones}

        updated_ids = set()
        for milestone_data in new_milestones:
            if "id" in milestone_data and milestone_data["id"] in existing_by_id:
                db_milestone = existing_by_id[milestone_data["id"]]
                for key, value in milestone_data.items():
                    if key != "id":
                        setattr(db_milestone, key, value)
                updated_ids.add(db_milestone.id)
            else:
                db_milestone = Milestone(
                    description=milestone_data["description"],
                    type=milestone_data["type"],
                    status=milestone_data["status"],
                    payout_amount=milestone_data["payout_amount"],
                    paid_amount=milestone_data.get("paid_amount", 0),
                    date=milestone_data["date"],
                )
                db_contract.milestones.append(db_milestone)
                await db.flush()  

        for m in list(db_contract.milestones):
            if m.id not in updated_ids and m.id is not None:
                await db.delete(m)

    await db.commit()
    await db.refresh(db_contract)
    return db_contract


