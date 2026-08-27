#worker 
from app.celery_app import celery
from app.services.pdf_service import load_and_chunk_pdf
from app.services.vectorstore_service import add_chunks_to_vectorstore
import logging

logger = logging.getLogger(__name__)

@celery.task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_backoff_max=300, max_retries=5)
def process_pdf(self, file_path, document_name):
    try:
        logger.info(f"Processing {document_name}")
        chunks = load_and_chunk_pdf(file_path)
        add_chunks_to_vectorstore(
            chunks,
            document_name
        )
        logger.info("Finished")
    except Exception as exc:
        logger.error(f"Task failed: {exc}. Retrying...")
        raise self.retry(exc=exc)