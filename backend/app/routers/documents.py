"""GET /documents and DELETE /document/{id} - manage the document library."""
from fastapi import APIRouter, HTTPException

from app.logging_config import get_logger
from app.models.schemas import DocumentListResponse
from app.services import document_registry, vectorstore_service

logger = get_logger(__name__)
router = APIRouter(tags=["documents"])


@router.get("/documents", response_model=DocumentListResponse)
async def list_documents() -> DocumentListResponse:
    return DocumentListResponse(documents=document_registry.list_all())


@router.delete("/document/{document_id}", status_code=204)
async def delete_document(document_id: str) -> None:
    doc = document_registry.get(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    vectorstore_service.delete_document(document_id)
    document_registry.remove(document_id)
    logger.info("Deleted document %s", document_id)
