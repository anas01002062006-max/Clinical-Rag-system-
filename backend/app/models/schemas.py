"""Pydantic request/response models. These are the API's public contract."""
from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class RetrievalStatus(str, Enum):
    SUPPORTED = "supported"
    PARTIALLY_SUPPORTED = "partially_supported"
    UNSUPPORTED = "unsupported"
    UNSAFE = "unsafe"


class Confidence(str, Enum):
    HIGH = "High Evidence"
    MEDIUM = "Medium Evidence"
    LOW = "Low Evidence"


class DocumentStatus(str, Enum):
    UPLOADING = "uploading"
    INDEXING = "indexing"
    READY = "ready"
    FAILED = "failed"


class DocumentInfo(BaseModel):
    document_id: str
    filename: str
    title: str
    status: DocumentStatus
    page_count: int = 0
    chunk_count: int = 0
    uploaded_at: datetime
    error: Optional[str] = None


class UploadResponse(BaseModel):
    document: DocumentInfo


class AskRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)
    document_id: Optional[str] = Field(
        default=None,
        description="Restrict retrieval to a single document. Omit to search all indexed documents.",
    )


class Citation(BaseModel):
    source: str
    document_id: str
    section: Optional[str] = None
    page: Optional[int] = None
    chunk_id: str
    similarity: float
    text: str


class AskResponse(BaseModel):
    answer: str
    citations: list[Citation]
    retrieval_status: RetrievalStatus
    confidence: Confidence
    next_action: str


class HistoryItem(BaseModel):
    id: str
    question: str
    answer: str
    confidence: Confidence
    retrieval_status: RetrievalStatus
    asked_at: datetime


class HistoryResponse(BaseModel):
    items: list[HistoryItem]


class DocumentListResponse(BaseModel):
    documents: list[DocumentInfo]


class ErrorResponse(BaseModel):
    detail: str
    error_code: str
