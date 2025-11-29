"""
User CRUD Operations

Handles all database operations related to user management in the SmartPayments platform.
Provides functions for creating, reading, and managing user accounts for both
freelancers and employers.

Key Functions:
- User creation with password hashing
- User retrieval by ID and email
- User listing with pagination
- Role-based user management

Dependencies:
- SQLAlchemy: Database ORM operations
- Password hashing utilities for security
- User schemas for data validation
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models import User
from schemas.user_schema import UserCreate, RoleEnum
from utils import get_password_hash

async def get_user_by_id(db: AsyncSession, user_id: int):
    """
    Retrieve a user by their unique ID.
    
    Args:
        db: Database session
        user_id: Unique identifier for the user
        
    Returns:
        User object if found, None otherwise
    """
    result = await db.execute(select(User).filter(User.id == user_id))
    return result.scalars().first()

async def get_user_by_email(db: AsyncSession, email: str):
    """
    Retrieve a user by their email address.
    
    Args:
        db: Database session
        email: User's email address
        
    Returns:
        User object if found, None otherwise
    """
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalars().first()
    return user

async def get_users(db: AsyncSession, skip: int = 0, limit: int = 100):
    """
    Retrieve a paginated list of users.
    
    Args:
        db: Database session
        skip: Number of records to skip (for pagination)
        limit: Maximum number of records to return
        
    Returns:
        List of User objects
    """
    result = await db.execute(select(User).offset(skip).limit(limit))
    return result.scalars().all()

async def create_user(db: AsyncSession, user: UserCreate):
    """
    Create a new user account with hashed password.
    
    Args:
        db: Database session
        user: UserCreate schema with user data
        
    Returns:
        Created User object with generated ID
        
    Note:
        Password is automatically hashed before storage.
        Role defaults to 'worker' if not specified.
    """
    hashed_password = get_password_hash(user.password)
  
    role = user.role if user.role in RoleEnum.__members__ else RoleEnum.worker
    db_user = User(
        username=user.username,
        email=user.email,
        password_hash=hashed_password,
        role=role,
      
        bio=user.bio,
        skills=user.skills if hasattr(user, 'skills') else None,
    )

    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user
