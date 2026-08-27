"""Lightweight JSON-file registry of uploaded documents.

For a hackathon-scale app a full database is overkill; a small JSON store
keeps document metadata (status, page/chunk counts) durable across restarts
without adding infra. Swap for Postgres/SQLite behind the same interface
if this needs to scale.
"""
from __future__ import annotations

import json
import os
import threading
from datetime import datetime, timezone

from app.config import get_settings
from app.logging_config import get_logger
from app.models.schemas import DocumentInfo, DocumentStatus

logger = get_logger(__name__)
_lock = threading.Lock()

REGISTRY_FILE_NAME = "documents.json"


def _registry_path() -> str:
    settings = get_settings()
    os.makedirs(settings.upload_dir, exist_ok=True)
    return os.path.join(os.path.dirname(settings.upload_dir.rstrip("/")) or ".", REGISTRY_FILE_NAME)


def _load() -> dict:
    path = _registry_path()
    if not os.path.exists(path):
        return {}
    with open(path, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            logger.warning("Document registry file was corrupt, starting fresh")
            return {}


def _save(data: dict) -> None:
    path = _registry_path()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, default=str)


def upsert(doc: DocumentInfo) -> None:
    with _lock:
        data = _load()
        data[doc.document_id] = json.loads(doc.model_dump_json())
        _save(data)


def get(document_id: str) -> DocumentInfo | None:
    data = _load()
    raw = data.get(document_id)
    return DocumentInfo(**raw) if raw else None


def list_all() -> list[DocumentInfo]:
    data = _load()
    items = [DocumentInfo(**raw) for raw in data.values()]
    items.sort(key=lambda d: d.uploaded_at, reverse=True)
    return items


def remove(document_id: str) -> bool:
    with _lock:
        data = _load()
        if document_id not in data:
            return False
        del data[document_id]
        _save(data)
        return True


def new_document_id() -> str:
    return f"CLIN-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{os.urandom(4).hex()}"
