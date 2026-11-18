from functools import lru_cache

from anthropic import Anthropic
from tavily import TavilyClient

from app.config import get_settings


@lru_cache
def get_anthropic() -> Anthropic:
    return Anthropic(api_key=get_settings().anthropic_api_key)


@lru_cache
def get_tavily() -> TavilyClient:
    return TavilyClient(api_key=get_settings().tavily_api_key)
