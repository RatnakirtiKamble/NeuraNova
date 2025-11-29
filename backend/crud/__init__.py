"""
CRUD Operations Module

Centralized import module for all database CRUD (Create, Read, Update, Delete) operations.
Provides a unified interface for database interactions across the SmartPayments platform.

Modules:
- user_crud: User management operations
- contract_crud: Contract and milestone management
- application_crud: Job application processing
- job_crud: Job posting and management

All functions are async and use SQLAlchemy for database operations.
"""

from .user_crud import create_user, get_user_by_email, get_user_by_id, get_users

from .contract_crud import create_contract, get_contract, get_contract, update_contract, get_contracts_by_user, get_all_contracts, create_contract, get_available_contracts

from .application_crud import create_application, get_applications_by_job, get_applications_by_worker, update_application_status, delete_application, get_employer_by_application

from .job_crud import create_job, get_job, get_all_jobs, get_jobs_by_employer, get_jobs_by_ids

# Export all CRUD functions for easy importing
__all__ = [ create_user, get_user_by_email, get_user_by_id, get_users, 
           create_contract, get_contract, update_contract, get_contracts_by_user, 
           get_all_contracts, create_contract, get_available_contracts,
           create_application, get_applications_by_job, get_applications_by_worker, get_employer_by_application,
           update_application_status, delete_application,
           create_job, get_job, get_all_jobs, get_jobs_by_employer, get_jobs_by_ids ]