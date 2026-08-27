"""GET /history - recent questions for the sidebar."""
from fastapi import APIRouter, Query

from app.models.schemas import HistoryResponse
from app.services import history_service

router = APIRouter(tags=["history"])


@router.get("/history", response_model=HistoryResponse)
async def get_history(limit: int = Query(default=50, ge=1, le=200)) -> HistoryResponse:
    items = history_service.list_recent(limit=limit)
    return HistoryResponse(items=items)
