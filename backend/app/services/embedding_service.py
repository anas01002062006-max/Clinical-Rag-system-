"""Singleton embedding model loader.

Loading a sentence-transformers model is expensive, so we build it once
and reuse it across requests (FastAPI dependency caches this via lru_cache).
"""
from functools import lru_cache

from langchain_huggingface import HuggingFaceEmbeddings

from app.config import get_settings
from app.logging_config import get_logger

logger = get_logger(__name__)


@lru_cache
def get_embedding_model() -> HuggingFaceEmbeddings:
    settings = get_settings()
    logger.info("Loading embedding model: %s", settings.embedding_model)
    return HuggingFaceEmbeddings(model_name=settings.embedding_model)
