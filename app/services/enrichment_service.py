import json
import logging

from app.constants import LANGUAGES
from app.prompts import enrichment_prompt
from app.services.llm_service import pedir_json
from app.services.technical_service import completar_autonomias

logger = logging.getLogger(__name__)

# (clave en la respuesta de la IA, clave en el coche)
MAPEO_CAMPOS = (
    ("anio_modelo", "anio_modelo"),
    ("generacion", "generacion"),
    ("version_exacta", "version_exacta"),
    ("tipo_motor", "tipo_motor"),
    ("autonomia_total_oficial", "autonomia_total_oficial"),
    ("autonomia_electrica_wltp", "autonomia_electrica_wltp"),
    ("consumo_combustible", "consumo_combustible"),
    ("consumo_electrico", "consumo_electrico"),
    ("potencia", "potencia"),
    ("maletero", "maletero"),
    ("precio_estimado", "precio_estimado"),
)
VALORES_VACIOS = (None, "", "N/D")
MAX_FUENTES_FALLBACK = 5
CAMPOS_TECNICOS = ("autonomia_total_oficial", "autonomia_total_estimada", "autonomia_electrica_wltp", "autonomia_total", "autonomia_electrica", "autonomia_electrica_estimada",
                   "consumo_combustible", "consumo_electrico", "deposito_litros",
                   "bateria_util_kwh", "potencia", "maletero")


def _aplicar_ficha(coche: dict, ficha: dict, fuentes: list[dict]) -> None:
    # Elimina cifras técnicas de la recomendación inicial: no deben sobrevivir
    # si la búsqueda no encuentra una fuente que las respalde.
    for campo in CAMPOS_TECNICOS:
        coche[campo] = None

    for origen, destino in MAPEO_CAMPOS:
        valor = ficha.get(origen)
        if valor not in VALORES_VACIOS:
            coche[destino] = valor

    if coche.get("autonomia_total_oficial"):
        coche["autonomia_total"] = coche["autonomia_total_oficial"]
    if coche.get("autonomia_electrica_wltp"):
        coche["autonomia_electrica"] = coche["autonomia_electrica_wltp"]

    completar_autonomias(coche, ficha)

    # dict.fromkeys preserva el orden (a diferencia de set).
    permitidas = list(dict.fromkeys(x["url"] for x in fuentes if x.get("url")))
    citadas = [u for u in ficha.get("fuentes", []) if isinstance(u, str) and u in permitidas]
    coche["fuentes_tecnicas"] = citadas or permitidas[:MAX_FUENTES_FALLBACK]


def enriquecer_coches(coches: list[dict], fuentes_por_coche: list[list[dict]],
                      market: dict, idioma: str) -> None:
    """Una sola llamada a Claude para extraer las fichas de todos los coches."""
    payload = [
        {
            "marca": c.get("marca"),
            "modelo_version": c.get("modelo"),
            "anio_modelo": c.get("anio_modelo"),
            "generacion": c.get("generacion"),
            "version_exacta": c.get("version_exacta"),
            "resultados": fuentes
        }
        for c, fuentes in zip(coches, fuentes_por_coche)
    ]
    try:
        respuesta = pedir_json(
            system=enrichment_prompt(market, LANGUAGES[idioma]),
            user=json.dumps(payload, ensure_ascii=False),
            max_tokens=3600,
        )
        fichas = {f.get("indice"): f for f in respuesta.get("vehiculos", [])}
        for i, (coche, fuentes) in enumerate(zip(coches, fuentes_por_coche)):
            _aplicar_ficha(coche, fichas.get(i, {}), fuentes)
    except Exception:
        # El enriquecimiento es opcional: si falla, devolvemos la recomendación base.
        logger.exception("Error enriqueciendo fichas técnicas")
        for coche, fuentes in zip(coches, fuentes_por_coche):
            urls = list(dict.fromkeys(
                x.get("url") for x in fuentes
                if isinstance(x, dict) and isinstance(x.get("url"), str)
                and x["url"].startswith(("https://", "http://"))
            ))
            coche["fuentes_tecnicas"] = urls[:MAX_FUENTES_FALLBACK]
            # No se conservan cifras técnicas iniciales sin validar.
            for campo in CAMPOS_TECNICOS:
                coche[campo] = None
