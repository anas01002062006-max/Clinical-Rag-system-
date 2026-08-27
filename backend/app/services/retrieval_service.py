"""Retrieval, thresholding, and evidence-quality scoring.

Chroma's `similarity_search_with_relevance_scores` returns a relevance
score in [0, 1] where HIGHER is better (unlike raw L2 distance). All
confidence/threshold logic below assumes that convention.
"""
from __future__ import annotations

from app.config import get_settings
from app.logging_config import get_logger
from app.models.schemas import Citation, Confidence, RetrievalStatus
from app.services import vectorstore_service

logger = get_logger(__name__)

HIGH_EVIDENCE_SCORE = 0.4
MEDIUM_EVIDENCE_SCORE = 0.35


def retrieve_evidence(question: str, document_id: str | None = None) -> list[Citation]:
    """Retrieve top-K chunks and drop anything below the relevance threshold."""
    settings = get_settings()
    results = vectorstore_service.similarity_search(
        query=question,
        k=settings.retrieval_k,
        document_id=document_id,
    )

    citations: list[Citation] = []
    for doc, score in results:
        if score < settings.distance_threshold:
            continue
        meta = doc.metadata
        citations.append(
            Citation(
                source=meta.get("title", meta.get("source", "Unknown document")),
                document_id=meta.get("document_id", "unknown"),
                section=meta.get("section"),
                page=meta.get("page_number"),
                chunk_id=meta.get("chunk_id", "unknown"),
                similarity=round(float(score), 4),
                text=doc.page_content.strip(),
            )
        )

    citations.sort(key=lambda c: c.similarity, reverse=True)
    logger.info("Retrieved %d evidence chunks above threshold for question", len(citations))
    return citations


def score_confidence(citations: list[Citation]) -> Confidence:
    if not citations:
        return Confidence.LOW
    top_score = citations[0].similarity
    if top_score >= HIGH_EVIDENCE_SCORE and len(citations) >= 2:
        return Confidence.HIGH
    if top_score >= MEDIUM_EVIDENCE_SCORE:
        return Confidence.MEDIUM
    return Confidence.LOW


def determine_status(citations: list[Citation], confidence: Confidence) -> RetrievalStatus:
    if not citations:
        return RetrievalStatus.UNSUPPORTED
    if confidence == Confidence.HIGH:
        return RetrievalStatus.SUPPORTED
    if confidence == Confidence.MEDIUM:
        return RetrievalStatus.PARTIALLY_SUPPORTED
    return RetrievalStatus.UNSUPPORTED


def suggest_next_action(status: RetrievalStatus) -> str:
    return {
        RetrievalStatus.SUPPORTED: "Ask a more specific follow-up question to go deeper on this topic.",
        RetrievalStatus.PARTIALLY_SUPPORTED: "Try rephrasing your question or narrowing it to a specific section.",
        RetrievalStatus.UNSUPPORTED: "Upload the relevant guideline, or try a different clinical topic.",
        RetrievalStatus.UNSAFE: "Consult the primary literature or a clinical specialist directly.",
    }[status]
