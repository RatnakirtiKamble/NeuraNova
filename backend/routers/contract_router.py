# routers/contract_router.py
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from db import get_db
from schemas import ContractResponse, ContractCreate, ContractStatus
from crud import create_contract, get_available_contracts, get_employer_by_application
from services import deploy_escrow_contract, deposit_to_escrow, release_from_escrow, get_escrow_balance

router = APIRouter(prefix="/contract", tags=["Contracts"])


@router.post("/list", response_model=list[ContractResponse])
async def list_contracts(request: Request, db: AsyncSession = Depends(get_db)):
    """
    List all contracts for the authenticated user (as employer or worker).
    """
    contracts = await get_available_contracts(db)
    return contracts


@router.post("/establish/{application_id}", response_model=ContractResponse)
async def establish_contract_route(
    application_id: int,
    payload: ContractCreate,
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    """
    Establish a contract for an accepted application.
    Employer = from application record
    Worker = logged-in user from JWT
    contract_address = from frontend payload
    """

    worker_id = request.state.user.id

    # Get employer from application
    employer = await get_employer_by_application(db, application_id)
    if not employer:
        raise HTTPException(status_code=404, detail="Employer not found")

    # Override employer & worker in payload
    payload.employer_id = employer.id
    payload.worker_id = worker_id

    # Create contract using CRUD
    contract = await create_contract(db, payload)

    return contract