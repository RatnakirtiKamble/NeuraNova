# celery.py
from celery import Celery

celery_app = Celery(
    "master_agent_worker",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1"
)

celery_app.conf.update(
    task_routes={
        "master_agent_worker.execute_milestone": {"queue": "milestone_queue"},
    },
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
)
