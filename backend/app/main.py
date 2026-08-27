"""FastAPI entrypoint for the Clinical RAG Assistant backend."""
from __future__ import annotations

import logging

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.logging_config import configure_logging, get_logger
from app.routers import ask, documents, history, upload
from prometheus_fastapi_instrumentator import Instrumentator

configure_logging(level=logging.INFO)
logger = get_logger(__name__)

settings = get_settings()

app = FastAPI(
    title="Clinical RAG Assistant API",
    description="Evidence-grounded question answering over uploaded clinical guidelines.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(ask.router)
app.include_router(history.router)
app.include_router(documents.router)

# Expose Prometheus metrics
Instrumentator().instrument(app).expose(app)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    logger.warning("HTTPException on %s %s: %s", request.method, request.url.path, exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "error_code": f"HTTP_{exc.status_code}"},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred.", "error_code": "INTERNAL_ERROR"},
    )


@app.get("/health", tags=["health"])
async def health_check() -> dict:
    return {"status": "ok"}
