"""
Database Connection Module

Handles database connection configuration and session management for the SmartPayments platform.
Provides async database operations using SQLAlchemy with PostgreSQL.

Key Features:
- Async database engine configuration
- Session factory for database operations
- Dependency injection for database sessions
- Connection pooling and optimization

Dependencies:
- SQLAlchemy: ORM and database abstraction
- PostgreSQL: Primary database
- AsyncIO: Asynchronous database operations
"""

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
from utils import settings

DATABASE_URL = settings.DATABASE_URL

engine = create_async_engine(DATABASE_URL, echo=True, future=True)

SessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False
)

Base = declarative_base()

async def get_db():
    async with SessionLocal() as session:
        yield session
