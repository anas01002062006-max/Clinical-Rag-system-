"""PDF parsing and chunking."""
from __future__ import annotations

import re
import uuid

from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import get_settings
from app.logging_config import get_logger

logger = get_logger(__name__)

_HEADING_RE = re.compile(r"^\s{0,3}(?:[A-Z][A-Z \-/]{4,80}|[0-9]+(?:\.[0-9]+)*\s+[A-Z].{3,80})\s*$")


class PDFProcessingError(Exception):
    """Raised when a PDF cannot be parsed or produces no usable text."""


def load_and_chunk_pdf(
    file_path: str,
    document_id: str,
    title: str,
) -> list[Document]:
    """Parse a PDF into pages, then split into overlapping chunks with rich metadata."""
    settings = get_settings()

    try:
        loader = PyPDFLoader(file_path)
        pages = loader.load()
    except Exception as exc:  # noqa: BLE001 - surface as a domain error
        logger.exception("Failed to load PDF %s", file_path)
        raise PDFProcessingError(f"Could not parse PDF: {exc}") from exc

    if not pages:
        raise PDFProcessingError("The PDF contains no readable pages.")

    current_section = "General"
    for page in pages:
        for line in page.page_content.splitlines()[:15]:
            if _HEADING_RE.match(line.strip()):
                current_section = line.strip()
                break
        page.metadata.update(
            {
                "document_id": document_id,
                "title": title,
                "page_number": page.metadata.get("page", 0) + 1,
                "section": current_section,
            }
        )

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
    )
    chunks = splitter.split_documents(pages)

    if not chunks:
        raise PDFProcessingError("No text could be extracted from this PDF (it may be scanned/image-only).")

    for chunk in chunks:
        chunk.metadata["chunk_id"] = f"{document_id}-{uuid.uuid4().hex[:8]}"

    logger.info("Parsed %s -> %d pages / %d chunks", file_path, len(pages), len(chunks))
    return chunks
