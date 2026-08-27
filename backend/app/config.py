"""Application configuration, loaded from environment variables (.env)."""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Groq LLM
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"

    # Embeddings
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"

    # Retrieval
    retrieval_k: int = 4
    distance_threshold: float = 0.4
    chunk_size: int = 1000
    chunk_overlap: int = 200

    # CORS
    cors_origins: str = "http://localhost:3000"

    # Storage
    upload_dir: str = "./data/uploads"
    chroma_dir: str = "./data/chroma"
    history_file: str = "./data/history.json"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
