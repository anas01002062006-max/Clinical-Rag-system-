"""POST /upload - ingest a PDF: parse, chunk, embed, store."""
#Retry Decorator + Exponential Backoff
from __future__ import annotations

import os
from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.config import get_settings
from app.logging_config import get_logger
from app.models.schemas import DocumentInfo, DocumentStatus, UploadResponse
from app.services import document_registry, vectorstore_service
from app.services.pdf_service import PDFProcessingError, load_and_chunk_pdf

logger = get_logger(__name__)
router = APIRouter(tags=["upload"])

MAX_FILE_SIZE_MB = 25
ALLOWED_CONTENT_TYPES = {"application/pdf"}


@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(file: UploadFile = File(...)) -> UploadResponse:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    settings = get_settings()
    os.makedirs(settings.upload_dir, exist_ok=True)

    contents = await file.read()
    size_mb = len(contents) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(status_code=413, detail=f"File exceeds {MAX_FILE_SIZE_MB}MB limit.")
    if size_mb == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    document_id = document_registry.new_document_id()
    title = os.path.splitext(file.filename or "Untitled")[0].replace("_", " ").replace("-", " ").title()
    dest_path = os.path.join(settings.upload_dir, f"{document_id}.pdf")

    with open(dest_path, "wb") as f:
        f.write(contents)

    doc_info = DocumentInfo(
        document_id=document_id,
        filename=file.filename or "document.pdf",
        title=title,
        status=DocumentStatus.INDEXING,
        uploaded_at=datetime.now(timezone.utc),
    )
    document_registry.upsert(doc_info)
    logger.info("Uploaded %s -> %s, indexing started", file.filename, document_id)

    try:
        chunks = load_and_chunk_pdf(dest_path, document_id=document_id, title=title)
        vectorstore_service.add_chunks(chunks)
    except PDFProcessingError as exc:
        doc_info.status = DocumentStatus.FAILED
        doc_info.error = str(exc)
        document_registry.upsert(doc_info)
        logger.error("Indexing failed for %s: %s", document_id, exc)
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        doc_info.status = DocumentStatus.FAILED
        doc_info.error = "Unexpected indexing error."
        document_registry.upsert(doc_info)
        logger.exception("Unexpected indexing failure for %s", document_id)
        raise HTTPException(status_code=500, detail="Indexing failed unexpectedly.") from exc

    page_count = len({c.metadata.get("page_number") for c in chunks})
    doc_info.status = DocumentStatus.READY
    doc_info.page_count = page_count
    doc_info.chunk_count = len(chunks)
    document_registry.upsert(doc_info)
    logger.info("Indexing complete for %s: %d pages, %d chunks", document_id, page_count, len(chunks))

    return UploadResponse(document=doc_info)
