"""
Application CRUD Operations

Handles all database operations related to job applications in the SmartPayments platform.
Provides functions for creating, reading, updating, and managing worker applications to jobs.

Key Features:
- Application creation and management
- Status updates (pending, accepted, rejected)
- Employer and worker-specific queries
- Contract integration for accepted applications

Dependencies:
- SQLAlchemy: Database ORM operations
- Application schemas for data validation
- Job model for relationship management
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models import WorkerApplication, Job
from sqlalchemy import and_
from schemas import WorkerApplicationCreate, WorkerApplicationResponse, ApplicationStatusEnum
from typing import List, Optional

async def create_application(db: AsyncSession, worker_id, application: WorkerApplicationCreate) -> WorkerApplication:
    """
    Create a new job application for a worker.
    
    Args:
        db: Database session
        worker_id: ID of the worker applying
        application: Application data including job_id and proposal
        
    Returns:
        Created WorkerApplication object
    """
    db_application = WorkerApplication(
        job_id=application.job_id,
        worker_id=worker_id,
        status=ApplicationStatusEnum.PENDING,
        proposal=application.proposal
    )
    db.add(db_application)
    await db.commit()
    await db.refresh(db_application)
    return db_application

async def get_applications_by_job(db: AsyncSession, job_id: int, employer_id: int) -> List[WorkerApplication]:
    """
    Get all pending applications for a specific job.
    
    Only returns applications for jobs owned by the specified employer.
    
    Args:
        db: Database session
        job_id: ID of the job
        employer_id: ID of the employer (for authorization)
        
    Returns:
        List of pending WorkerApplication objects
    """
    stmt = select(WorkerApplication).join(WorkerApplication.job).filter(
        and_(
            WorkerApplication.job_id == job_id,
            Job.employer_id == employer_id,
            WorkerApplication.status == ApplicationStatusEnum.PENDING
        )
    )
    result = await db.execute(stmt)
    return result.scalars().all()

async def update_application_status(db: AsyncSession, application_id: int, employer_id: int, status: ApplicationStatusEnum) -> Optional[WorkerApplication]:
    """
    Update the status of an application (accept/reject).
    
    Only the employer who owns the job can update application status.
    
    Args:
        db: Database session
        application_id: ID of the application to update
        employer_id: ID of the employer (for authorization)
        status: New status to set
        
    Returns:
        Updated WorkerApplication object if found, None otherwise
    """
    stmt = select(WorkerApplication).filter(
        and_(
            WorkerApplication.id == application_id,
            WorkerApplication.job.has(employer_id=employer_id)
        )
    )
    result = await db.execute(stmt)
    db_application = result.scalars().first()
    if not db_application:
        return None

    db_application.status = status
    await db.commit()
    await db.refresh(db_application)
    return db_application

async def get_applications_by_worker(db: AsyncSession, worker_id: int) -> List[WorkerApplication]:
    """
    Get all applications submitted by a specific worker.
    
    Args:
        db: Database session
        worker_id: ID of the worker
        
    Returns:
        List of WorkerApplication objects for the worker
    """
    result = await db.execute(
        select(WorkerApplication).filter(WorkerApplication.worker_id == worker_id)
    )
    return result.scalars().all()


async def get_application_by_id(db: AsyncSession, application_id: int, employer_id: int) -> Optional[WorkerApplication]:
    """
    Get a specific application by ID with employer authorization.
    
    Args:
        db: Database session
        application_id: ID of the application
        employer_id: ID of the employer (for authorization)
        
    Returns:
        WorkerApplication object if found and authorized, None otherwise
    """
    stmt = select(WorkerApplication).join(WorkerApplication.job).filter(
        and_(
            WorkerApplication.id == application_id,
            WorkerApplication.job.has(employer_id=employer_id)
        )
    )
    result = await db.execute(stmt)
    return result.scalars().first()

async def delete_application(db: AsyncSession, application_id: int) -> bool:
    """
    Delete an application by ID.
    
    Args:
        db: Database session
        application_id: ID of the application to delete
        
    Returns:
        True if deleted successfully, False if not found
    """
    result = await db.execute(
        select(WorkerApplication).filter(WorkerApplication.id == application_id)
    )
    db_application = result.scalars().first()
    if not db_application:
        return False

    await db.delete(db_application)
    await db.commit()
    return True

async def get_employer_by_application(db: AsyncSession, application_id: int) -> Optional[int]:
    """
    Get the employer ID for a specific application.
    
    Args:
        db: Database session
        application_id: ID of the application
        
    Returns:
        Employer ID if found, None otherwise
    """
    stmt = select(WorkerApplication).filter(WorkerApplication.id == application_id)
    result = await db.execute(stmt)
    db_application = result.scalars().first()
    if not db_application:
        return None
    return db_application.job.employer_id

async def update_application_contract(db: AsyncSession, application_id: int, contract_address: str, employer_wallet_address: str):
    """
    Update an application with contract information.
    
    Used when an application is accepted and a smart contract is deployed.
    
    Args:
        db: Database session
        application_id: ID of the application
        contract_address: Blockchain contract address
        employer_wallet_address: Employer's wallet address
        
    Returns:
        Updated WorkerApplication object if found, None otherwise
    """
    result = await db.execute(
        select(WorkerApplication).filter(WorkerApplication.id == application_id)
    )
    db_application = result.scalars().first()
    if not db_application:
        return None

    db_application.contract_address = contract_address
    if employer_wallet_address:
        db_application.employer_wallet_address = employer_wallet_address

    await db.commit()
    await db.refresh(db_application)
    return db_application
