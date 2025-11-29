# routers/application_router.py
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from db import get_db
from crud import (
    create_application,
    get_applications_by_job,
    get_applications_by_worker,
    update_application_status,
    get_jobs_by_ids
)
from schemas import (
    WorkerApplicationCreate,
    WorkerApplicationResponse,
    WorkerAcceptedApplicationResponse,
    ApplicationStatusEnum,
    ApplicationStatusUpdate,
    MilestoneResponse
    
)

router = APIRouter(prefix="/applications", tags=["Applications"])

# -----------------------------
# Worker applies for a contract
# -----------------------------
@router.post("/apply", response_model=WorkerApplicationResponse, status_code=status.HTTP_201_CREATED)
async def apply_for_job(
    application: WorkerApplicationCreate,
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    user = request.state.user
    if user.role != "worker":
        raise HTTPException(status_code=403, detail="Only workers can apply for jobs")
  
    db_application = await create_application(db, user.id, application)
    return db_application

# ------------------------------------
# Employer views all applications for a job
# ------------------------------------
@router.get("/applied/{job_id}", response_model=list[WorkerApplicationResponse])
async def view_job_applications(job_id: int, request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    if user.role == "worker":
        raise HTTPException(status_code=403, detail="Only employers can view applications")

    applications = await get_applications_by_job(db, job_id, user.id)

    from crud.user_crud import get_user_by_id
    enriched = []
    for app in applications:
        worker = await get_user_by_id(db, app.worker_id)
        app_dict = app.__dict__.copy()
        app_dict["worker_name"] = getattr(worker, "username", None)
        app_dict["worker_id"] = getattr(worker, "id", None)
        enriched.append(app_dict)
    return enriched


@router.get("/{application_id}", response_model=WorkerApplicationResponse)
async def get_application(application_id: int, request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    # Only employers can view individual applications for their jobs here
    if user.role != "employer":
        raise HTTPException(status_code=403, detail="Only employers can view this resource")

    from crud.application_crud import get_application_by_id
    from crud.user_crud import get_user_by_id

    db_app = await get_application_by_id(db, application_id, user.id)
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")

    worker = await get_user_by_id(db, db_app.worker_id)
    app_dict = db_app.__dict__.copy()
    app_dict["worker_name"] = getattr(worker, "username", None)
    app_dict["worker_id"] = getattr(worker, "id", None)
    app_dict["wallet_address"] = getattr(worker, "wallet_address", None)
    return app_dict

@router.put("/accept/{application_id}", response_model=WorkerApplicationResponse)
async def update_application(application_id: int, status: ApplicationStatusUpdate, request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    if user.role != "employer":
        raise HTTPException(status_code=403, detail="Only employers can accept applications")

    db_application = await update_application_status(db, application_id, user.id, status.status)
    if not db_application:
        raise HTTPException(status_code=404, detail="Application not found")

    return db_application


@router.post("/{application_id}/sign-contract", response_model=WorkerApplicationResponse)
async def sign_contract(application_id: int, payload: dict, request: Request, db: AsyncSession = Depends(get_db)):
    """
    Store contract address and employer wallet for an accepted application.
    Expects payload: { contract_address: str, employer_wallet_address: str }
    """
    user = request.state.user
    if user.role != "employer":
        raise HTTPException(status_code=403, detail="Only employers can sign contracts")

    from crud.application_crud import get_application_by_id, update_application_contract

    db_app = await get_application_by_id(db, application_id, user.id)
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")

    contract_address = payload.get("contract_address")
    employer_wallet_address = payload.get("employer_wallet_address")
    if not contract_address:
        raise HTTPException(status_code=400, detail="contract_address is required")

    # persist to DB
    updated = await update_application_contract(db, application_id, contract_address, employer_wallet_address)
    return updated

# ------------------------------------
# Employer accepts or rejects an application
# ------------------------------------
@router.post("/decide/{application_id}", response_model=WorkerApplicationResponse)
async def decide_application(application_id: int, status: ApplicationStatusEnum, request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    if user.role != "employer":
        raise HTTPException(status_code=403, detail="Only employers can accept or reject applications")
    
    db_application = await update_application_status(db, application_id, status)
    if not db_application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return db_application

# ------------------------------------
# Optional: Worker views their own applications
# ------------------------------------
@router.get("/worker/me", response_model=list[WorkerAcceptedApplicationResponse])
async def my_applications(request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    if user.role != "worker":
        raise HTTPException(status_code=403, detail="Only workers can view their applications")
    
    applications = await get_applications_by_worker(db, user.id)

    # Fetch all jobs in one query
    job_ids = [app.job_id for app in applications]
    job_map = await get_jobs_by_ids(db, job_ids)

    enriched = []
    for app in applications:
        app_dict = app.__dict__.copy()
        job = job_map.get(app.job_id)
        if job:
            app_dict["objective"] = job.objective
            app_dict["description"] = job.description
            app_dict["payout_amount"] = job.payout_amount
            app_dict["job_due_date"] = job.due_date
            app_dict["milestones"] = [MilestoneResponse.from_orm(m) for m in getattr(job, "milestones", [])]
        else:
            app_dict["objective"] = None
            app_dict["description"] = None
            app_dict["payout_amount"] = None
            app_dict["milestones"] = []

        app_dict["contract_address"] = getattr(app, "contract_address", None)
        enriched.append(app_dict)

    return enriched

async def check_commit(request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    if user.role != "worker":
        raise HTTPException(status_code=403, detail="Only workers can check commits")

    # Logic to check commits goes here
    return {"message": "Commits checked successfully"}