"""
Job CRUD Operations

Handles all database operations related to job management in the SmartPayments platform.
Provides functions for creating, reading, and managing job postings with AI-generated milestones.

Key Features:
- Job creation with AI-generated milestones
- Job retrieval with milestone loading
- Employer-specific job filtering
- Batch job retrieval for performance

Dependencies:
- SQLAlchemy: Database ORM operations
- AI milestone generation for automated milestone creation
- Job and milestone schemas for data validation
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from models import Job, Milestone, User
from schemas import JobCreate, JobResponse, MilestoneCreate, JobStatusEnum, MilestoneTypeEnum, MilestoneStatusEnum
from LangChainUtils.milestoneGenerator import generate_milestones
import json 
from datetime import datetime

from sqlalchemy.orm import selectinload

async def get_all_jobs(db: AsyncSession):
    """
    Retrieve all jobs with their associated milestones.
    
    Args:
        db: Database session
        
    Returns:
        List of Job objects with loaded milestones
    """
    result = await db.execute(
        select(Job).options(selectinload(Job.milestones))
    )
    return result.scalars().unique().all()

async def get_jobs_by_employer(db: AsyncSession, employer_id: int):
    """
    Retrieve all jobs posted by a specific employer.
    
    Args:
        db: Database session
        employer_id: ID of the employer
        
    Returns:
        List of Job objects with loaded milestones for the employer
    """
    result = await db.execute(
        select(Job)
        .options(selectinload(Job.milestones))
        .filter(Job.employer_id == employer_id)
    )
    return result.scalars().unique().all()

async def get_job(db: AsyncSession, job_id: int) -> Job:
    """
    Retrieve a specific job by its ID.
    
    Args:
        db: Database session
        job_id: Unique identifier for the job
        
    Returns:
        Job object if found, None otherwise
    """
    result = await db.execute(select(Job).filter(Job.id == job_id))
    return result.scalars().first()

async def get_jobs_by_ids(db: AsyncSession, job_ids: list[int]) -> dict[int, Job]:
    """
    Fetch multiple jobs with milestones loaded, given a list of job IDs.
    
    Optimized for batch retrieval to avoid N+1 query problems.
    
    Args:
        db: Database session
        job_ids: List of job IDs to retrieve
        
    Returns:
        Dictionary mapping job IDs to Job objects with loaded milestones
    """
    if not job_ids:
        return {}

    result = await db.execute(
        select(Job)
        .options(selectinload(Job.milestones))  
        .where(Job.id.in_(job_ids))
    )
    jobs = result.scalars().all()
    return {job.id: job for job in jobs}


async def create_job(
    db: AsyncSession,
    employer_id: int,
    objective: str,
    payout_amount: float,
    description: str,
    category: str,
    due_date: datetime.date
) -> Job:
    """
    Create a new job with AI-generated milestones.
    
    This function creates a job in OPEN status and automatically generates
    milestones using Google Gemini AI based on the job objective and requirements.
    
    Args:
        db: Database session
        employer_id: ID of the employer creating the job
        objective: Job objective/description
        payout_amount: Total payout amount for the job
        description: Detailed job description
        category: Job category/type
        due_date: Project due date
        
    Returns:
        Created Job object with AI-generated milestones
        
    Note:
        Milestones are automatically generated using AI based on the job
        objective, payout amount, and due date.
    """

    milestones_json = generate_milestones(objective, payout_amount, due_date, description)

    milestone_objs = []
    for m in milestones_json.get("milestones", []):
        due_date_obj = (
            datetime.strptime(m["due_date"], "%Y-%m-%d").date()
            if isinstance(m["due_date"], str)
            else m["due_date"]
        )

        milestone_objs.append(
            Milestone(
                description=m["title"],
                type=MilestoneTypeEnum.Code,
                status=MilestoneStatusEnum.Pending,
                payout_amount=m["payout"],
                due_date=due_date_obj
            )
        )

    db_job = Job(
        employer_id=employer_id,
        objective=objective,
        payout_amount=payout_amount,
        status=JobStatusEnum.PENDING,
        category=category,
        description=description,
        milestones=milestone_objs,
        due_date=due_date
    )

    db.add(db_job)
    await db.commit()

    result = await db.execute(
        select(Job)
        .options(selectinload(Job.milestones))
        .where(Job.id == db_job.id)
    )
    job_with_milestones = result.scalars().first()

    return job_with_milestones
