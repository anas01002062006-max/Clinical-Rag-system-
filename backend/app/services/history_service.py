"""JSON-file persisted question history."""
from __future__ import annotations

import json
import os
import threading
import uuid
from datetime import datetime, timezone

from app.config import get_settings
from app.logging_config import get_logger
from app.models.schemas import Confidence, HistoryItem, RetrievalStatus

logger = get_logger(__name__)
_lock = threading.Lock()

MAX_HISTORY_ITEMS = 200


def _load() -> list[dict]:
    settings = get_settings()
    if not os.path.exists(settings.history_file):
        return []
    with open(settings.history_file, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            logger.warning("History file was corrupt, starting fresh")
            return []


def _save(items: list[dict]) -> None:
    settings = get_settings()
    os.makedirs(os.path.dirname(settings.history_file), exist_ok=True)
    with open(settings.history_file, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2, default=str)


def add_entry(question: str, answer: str, confidence: Confidence, status: RetrievalStatus) -> HistoryItem:
    item = HistoryItem(
        id=uuid.uuid4().hex,
        question=question,
        answer=answer,
        confidence=confidence,
        retrieval_status=status,
        asked_at=datetime.now(timezone.utc),
    )
    with _lock:
        items = _load()
        items.insert(0, json.loads(item.model_dump_json()))
        items = items[:MAX_HISTORY_ITEMS]
        _save(items)
    return item


def list_recent(limit: int = 50) -> list[HistoryItem]:
    items = _load()[:limit]
    return [HistoryItem(**raw) for raw in items]
