"""
SmartPayments Backend Server

A FastAPI-based backend service for a blockchain-powered freelancing platform.
Handles user authentication, job management, application processing, milestone tracking,
and smart contract integration for secure escrow payments.

Key Features:
- User authentication and authorization (JWT-based)
- Job posting and application management
- Milestone-based project tracking
- AI-powered milestone verification using Google Gemini
- Smart contract integration for escrow payments
- Real-time project status updates

Architecture:
- FastAPI web framework
- PostgreSQL database with SQLAlchemy ORM
- JWT middleware for authentication
- CORS middleware for frontend integration
- Modular router structure for API endpoints
"""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import uvicorn 

# Router imports
from routers import *

# Middleware imports
from middleware import JWTMiddleware, setup_cors

# Database imports
from db import engine, Base

# ===== Server Configuration =====
app = FastAPI(
    title="VeriTask Backend",
    description="Backend APIs for authentication, compute, status tracking, and uploads",
    version="1.0.0"
)

# ===== Startup Event =====
@app.on_event("startup")
async def startup_event():
    print("Initializing database...")

    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Database initialized successfully!")

# ===== Middleware =====
setup_cors(app)  
app.add_middleware(JWTMiddleware) 

# ===== Routers =====
app.include_router(auth_router, tags=["Authentication"])
app.include_router(contract_router, tags=["Contracts"])
app.include_router(application_router, tags=["Applications"])
app.include_router(job_router, tags=["Jobs"])
app.include_router(tracker_router, tags=["Project Tracker"])


@app.get("/")
def root():
    return {"message": "Welcome to SmartPay"}

# ===== Entrypoint =====
if __name__ == "__main__":
    uvicorn.run(
        "server:app",        
        host="0.0.0.0",      
        port=8000,           
        reload=True          
    )
