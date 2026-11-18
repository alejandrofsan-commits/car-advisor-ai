import asyncio
import json

from app.constants import COUNTRIES, LANGUAGES
from app.exceptions import ExternalServiceError, InvalidAIResponseError
from app.prompts import recommendation_prompt
from app.schemas import PeticionUsuario
from app.services.enrichment_service import enriquecer_coches
from app.services.image_service import buscar_imagen_coche
from app.services.llm_service import pedir_json
from app.services.search_service import buscar_informacion
from app.services.technical_service import buscar_datos_tecnicos

NUM_COCHES = 2


def _query_mercado(gustos: str, market: dict) -> str:
    return (
        f"Current new and used car market in {market['market']}; models officially sold, "
        f"local prices in {market['currency']}, local trim availability. User needs: {gustos}"
    )


def _mensaje_usuario(gustos: str, market: dict, research: list[dict]) -> str:
    return (
        f"Requirements: {gustos}\n"
        f"Market: {market['market']}\n"
        f"Currency: {market['currency']}\n"
        f"Research: {json.dumps(research, ensure_ascii=False)}"
    )


async def generar_recomendacion(peticion: PeticionUsuario) -> dict:
    market = COUNTRIES[peticion.pais]

    # 1. Investigación del mercado
    info = await asyncio.to_thread(
        buscar_informacion, _query_mercado(peticion.gustos, market), 6
    )
    if not info["results"]:
        raise ExternalServiceError("No se pudo obtener información del mercado.")

    # 2. Recomendación base
    resultado = await asyncio.to_thread(
        pedir_json,
        recommendation_prompt(market, LANGUAGES[peticion.idioma]),
        _mensaje_usuario(peticion.gustos, market, info["results"]),
        3000,
    )
    coches = resultado.get("coches")
    if not isinstance(coches, list) or len(coches) != NUM_COCHES:
        raise InvalidAIResponseError("La IA no ha devuelto exactamente dos vehículos.")

    # 3. Búsquedas técnicas en paralelo (una por coche)
    fuentes = await asyncio.gather(
        *(asyncio.to_thread(buscar_datos_tecnicos, c, market) for c in coches)
    )

    # 4. Enriquecimiento e imágenes en paralelo (son independientes)
    imagenes, _ = await asyncio.gather(
        asyncio.gather(*(
            asyncio.to_thread(buscar_imagen_coche, c.get("marca", ""), c.get("modelo", ""), market)
            for c in coches
        )),
        asyncio.to_thread(enriquecer_coches, coches, list(fuentes), market, peticion.idioma),
    )
    for coche, imagen in zip(coches, imagenes):
        coche["imagen"] = imagen

    resultado.update(pais=peticion.pais, moneda=market["currency"], idioma=peticion.idioma)
    return resultado
