# ==============================
# Redis + Celery
# ==============================
from celery import Celery

celery = Celery(
    "clinical_rag",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1"
)

celery.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
)