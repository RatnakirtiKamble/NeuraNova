from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from db import get_db
from schemas import JobCreate, JobResponse
from crud import create_job, get_all_jobs, get_jobs_by_employer

router = APIRouter(prefix="/job", tags=["Jobs"])

@router.post("/create", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job_endpoint(job: JobCreate, request: Request, db: AsyncSession = Depends(get_db)):
    """
    Employer creates a job.
    Status = OPEN.
    Milestones auto-generated via AI.
    """
    user = request.state.user
    if user.role != "employer":
        raise HTTPException(status_code=403, detail="Only employers can create jobs")

    db_job = await create_job(
        db,
        employer_id=user.id,
        objective=job.objective,
        payout_amount=job.payout_amount,
        due_date=job.due_date,
        description=job.description,
        category=job.category
    )

    return db_job

@router.get("/", response_model=list[JobResponse])
async def get_jobs(request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user

    if user.role == "employer":
        jobs = await get_jobs_by_employer(db, employer_id=user.id)
    else:
        jobs = await get_all_jobs(db)

    return [JobResponse.model_validate(job) for job in jobs]
