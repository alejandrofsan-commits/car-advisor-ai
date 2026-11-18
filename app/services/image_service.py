import re
from typing import Optional
from urllib.parse import urlparse

from app.services.search_service import buscar_informacion


def _extraer_url(item) -> str:
    if isinstance(item, str):
        return item
    if isinstance(item, dict):
        return item.get("url", "")
    return ""


def _es_imagen_util(item, marca: str, modelo: str) -> bool:
    url = _extraer_url(item)
    if not url.startswith("https://"):
        return False
    host = urlparse(url).netloc.lower()
    if not host or any(x in host for x in ("facebook.com", "instagram.com", "pinterest.", "tiktok.com")):
        return False
    # Cuando Tavily proporciona título/descripción, exigimos coincidencia del modelo.
    if isinstance(item, dict):
        texto = " ".join(str(item.get(k) or "") for k in ("title", "description", "url")).lower()
        modelo_tokens = [x.lower() for x in re.findall(r"[a-zA-Z0-9]+", modelo) if len(x) > 2]
        marca_ok = marca.lower() in texto if marca else True
        modelo_ok = not modelo_tokens or any(x in texto for x in modelo_tokens)
        if (item.get("title") or item.get("description")) and not (marca_ok and modelo_ok):
            return False
    return True


def buscar_imagen_coche(marca: str, modelo: str, market: dict) -> Optional[str]:
    consultas = (
        f'"{marca} {modelo}" official press photo exterior {market["market"]}',
        f'"{marca} {modelo}" car exterior photo',
    )
    for query in consultas:
        data = buscar_informacion(query, max_results=5, depth="basic", images=True)
        for item in data.get("images", []):
            if _es_imagen_util(item, marca, modelo):
                return _extraer_url(item)
    return None
