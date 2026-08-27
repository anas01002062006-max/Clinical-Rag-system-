"""Chroma vector store wrapper.

A single persistent Chroma collection holds chunks from all documents.
Each chunk carries a `document_id` in its metadata so retrieval can be
scoped to one document or run across the whole library.
"""
from __future__ import annotations

from functools import lru_cache

from langchain_chroma import Chroma
from langchain_core.documents import Document

from app.config import get_settings
from app.logging_config import get_logger
from app.services.embedding_service import get_embedding_model

logger = get_logger(__name__)

COLLECTION_NAME = "clinical_guidelines"


@lru_cache
def get_vectorstore() -> Chroma:
    settings = get_settings()
    return Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=get_embedding_model(),
        persist_directory=settings.chroma_dir,
    )


def add_chunks(chunks: list[Document]) -> int:
    store = get_vectorstore()
    ids = [chunk.metadata["chunk_id"] for chunk in chunks]
    store.add_documents(documents=chunks, ids=ids)
    logger.info("Indexed %d chunks into Chroma", len(chunks))
    return len(chunks)


def similarity_search(query: str, k: int, document_id: str | None = None):
    store = get_vectorstore()
    filter_ = {"document_id": document_id} if document_id else None
    return store.similarity_search_with_relevance_scores(query, k=k, filter=filter_)


def delete_document(document_id: str) -> None:
    store = get_vectorstore()
    store.delete(where={"document_id": document_id})
    logger.info("Deleted chunks for document %s", document_id)
