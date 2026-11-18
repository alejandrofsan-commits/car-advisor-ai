from pathlib import Path

from fastapi import APIRouter
from fastapi.responses import HTMLResponse

from app.config import get_settings
from app.constants import COUNTRIES, DEFAULT_COUNTRY, DEFAULT_LANGUAGE, LANGUAGES
from app.schemas import PeticionUsuario
from app.services import generar_recomendacion

router = APIRouter()
INDEX_HTML = Path(__file__).resolve().parent.parent / "index.html"


@router.get("/", response_model=None)
async def root():
    if INDEX_HTML.exists():
        return HTMLResponse(INDEX_HTML.read_text(encoding="utf-8"))
    return {"application": get_settings().app_name, "status": "ok"}


@router.get("/api/health")
async def health():
    s = get_settings()
    return {"status": "ok", "application": s.app_name, "version": s.version}


@router.get("/api/config")
async def config():
    return {
        "countries": COUNTRIES,
        "languages": LANGUAGES,
        "default_country": DEFAULT_COUNTRY,
        "default_language": DEFAULT_LANGUAGE,
    }


@router.post("/api/recomendar")
async def recomendar_coche(datos: PeticionUsuario):
    return {"resultado": await generar_recomendacion(datos)}
