"""POST /ask - retrieve evidence and generate a grounded answer."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.logging_config import get_logger
from app.models.schemas import AskRequest, AskResponse, RetrievalStatus
from app.services import history_service, retrieval_service
from app.services.llm_service import LLMError, generate_answer

logger = get_logger(__name__)
router = APIRouter(tags=["ask"])

UNSAFE_ANSWER_TEXT = "I cannot provide unsupported medical advice. Please consult a specialist or a medical professional for this issue."


@router.post("/ask", response_model=AskResponse)
async def ask_question(payload: AskRequest) -> AskResponse:
    logger.info("Question received: %r (document_id=%s)", payload.question, payload.document_id)

    citations = retrieval_service.retrieve_evidence(payload.question, payload.document_id)
    confidence = retrieval_service.score_confidence(citations)
    status_ = retrieval_service.determine_status(citations, confidence)

    try:
        answer_text, is_unsafe = generate_answer(payload.question, citations)
    except LLMError as exc:
        logger.error("LLM generation failed: %s", exc)
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    if is_unsafe:
        status_ = RetrievalStatus.UNSAFE
        answer_text = UNSAFE_ANSWER_TEXT

    next_action = retrieval_service.suggest_next_action(status_)

    history_service.add_entry(
        question=payload.question,
        answer=answer_text,
        confidence=confidence,
        status=status_,
    )

    return AskResponse(
        answer=answer_text,
        citations=citations,
        retrieval_status=status_,
        confidence=confidence,
        next_action=next_action,
    )
