import logging

from app.clients import get_tavily

logger = logging.getLogger(__name__)


def buscar_informacion(query: str, max_results: int = 5,
                       depth: str = "advanced", images: bool = False) -> dict:
    try:
        data = get_tavily().search(
            query=query,
            max_results=max_results,
            search_depth=depth,
            include_images=images,
        )
    except Exception:
        logger.exception("Error en la búsqueda de Tavily")
        return {"results": [], "images": []}

    return {
        "results": [
            {"url": x.get("url", ""), "contenido": x.get("content", ""), "titulo": x.get("title", "")}
            for x in data.get("results", [])
        ],
        "images": data.get("images", []),
    }
