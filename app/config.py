import os
from dataclasses import dataclass
from functools import lru_cache

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    anthropic_api_key: str
    tavily_api_key: str
    model: str
    cors_origins: tuple[str, ...]
    app_name: str = "Car Advisor AI"
    version: str = "5.1"


@lru_cache
def get_settings() -> Settings:
    anthropic_key = os.getenv("ANTHROPIC_API_KEY")
    tavily_key = os.getenv("TAVILY_API_KEY")

    missing = [name for name, value in (
        ("ANTHROPIC_API_KEY", anthropic_key),
        ("TAVILY_API_KEY", tavily_key),
    ) if not value]
    if missing:
        raise RuntimeError(f"Faltan variables de entorno: {', '.join(missing)}")

    origins = tuple(
        o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()
    )
    return Settings(
        anthropic_api_key=anthropic_key,
        tavily_api_key=tavily_key,
        model=os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-5"),
        cors_origins=origins,
    )
