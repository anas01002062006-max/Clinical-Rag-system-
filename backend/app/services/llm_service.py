"""Groq LLM invocation for grounded answer generation."""
from __future__ import annotations

from functools import lru_cache

from langchain_groq import ChatGroq

from app.config import get_settings
from app.logging_config import get_logger
from app.models.schemas import Citation
from app.prompts.clinical_prompt import ANSWER_PROMPT

logger = get_logger(__name__)

UNSAFE_MARKERS = (
    "cannot provide unsupported medical advice",
    "requires clinician judgment",
    "requires individualized clinical judgment",
)


class LLMError(Exception):
    """Raised when the LLM call fails (missing key, network error, etc.)."""


@lru_cache
def get_llm() -> ChatGroq:
    settings = get_settings()
    if not settings.groq_api_key:
        raise LLMError("GROQ_API_KEY is not configured. Set it in backend/.env")
    return ChatGroq(model=settings.groq_model, temperature=0.1, api_key=settings.groq_api_key)


def _format_context(citations: list[Citation]) -> str:
    blocks = []
    for c in citations:
        blocks.append(
            f"[{c.chunk_id} | {c.source} | {c.section or 'N/A'} | page {c.page or '?'}]\n{c.text}"
        )
    return "\n\n".join(blocks)


def generate_answer(question: str, citations: list[Citation]) -> tuple[str, bool]:
    """Returns (answer_text, is_flagged_unsafe)."""


    llm = get_llm()
    context = _format_context(citations)

    try:
        messages = ANSWER_PROMPT.invoke({"context": context, "question": question})
        response = llm.invoke(messages)
    except Exception as exc:  # noqa: BLE001
        logger.exception("Groq LLM call failed")
        raise LLMError(f"The language model request failed: {exc}") from exc

    answer_text = (response.content or "").strip()
    is_unsafe = any(marker in answer_text.lower() for marker in UNSAFE_MARKERS)
    return answer_text, is_unsafe
