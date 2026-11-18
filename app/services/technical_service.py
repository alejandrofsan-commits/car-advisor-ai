from typing import Optional

from app.services.powertrain_service import (
    CAMPOS_BUSQUEDA, CAMPOS_FALLBACK, CAMPOS_FALLBACK_DEFECTO, COMBUSTION,
    SENALES_DEFECTO, SENALES_REQUERIDAS, Motorizacion, clasificar_motorizacion,
)
from app.services.search_service import buscar_informacion
from app.utils.parsing import contiene_alguno, numero

TERMINOS_MULTIIDIOMA = (
    "consommation consommation mixte autonomie réservoir batterij verbruik "
    "actieradius tankinhoud Verbrauch Reichweite Tankinhalt"
)

CAMPOS_A_COPIAR = ("consumo_combustible", "consumo_electrico", "deposito_litros", "bateria_util_kwh")


def _faltan_datos(resultados: list[dict], tipo: Motorizacion) -> bool:
    texto = " ".join(f"{x.get('titulo', '')} {x.get('contenido', '')}" for x in resultados).lower()
    grupos = SENALES_REQUERIDAS.get(tipo, SENALES_DEFECTO)
    return not all(contiene_alguno(texto, grupo) for grupo in grupos)


def buscar_datos_tecnicos(coche: dict, market: dict) -> list[dict]:
    version = f"{coche.get('marca', '')} {coche.get('modelo', '')}".strip()
    tipo = clasificar_motorizacion(coche)

    query = (
        f'"{version}" {market["market"]} {tipo.value} exact version engine year official manufacturer technical specifications '
        f'{CAMPOS_BUSQUEDA[tipo]} {TERMINOS_MULTIIDIOMA} ADAC EV Database'
    )
    resultados = buscar_informacion(query, max_results=7)["results"]

    # Segunda búsqueda solo si faltan datos relevantes para ESA motorización.
    if _faltan_datos(resultados, tipo):
        fallback_query = (
            f'"{version}" {tipo.value} {market["market"]} exact version engine year technical data specifications '
            f'{CAMPOS_FALLBACK.get(tipo, CAMPOS_FALLBACK_DEFECTO)} manufacturer ADAC official brochure'
        )
        extra = buscar_informacion(fallback_query, max_results=5)["results"]
        vistos = {x.get("url") for x in resultados}
        resultados.extend(x for x in extra if x.get("url") not in vistos)

    return resultados


def _estimar_km(capacidad: Optional[float], consumo: Optional[float]) -> Optional[int]:
    if capacidad and consumo and consumo > 0:
        return round((capacidad / consumo * 100) / 10) * 10
    return None


def completar_autonomias(coche: dict, datos: dict) -> None:
    """Completa autonomías solo cuando el cálculo usa datos técnicos compatibles."""
    tipo = clasificar_motorizacion(
        {**coche, "tipo_motor": coche.get("tipo_motor") or datos.get("tipo_motor")}
    )

    if tipo in (Motorizacion.BEV, Motorizacion.PHEV):
        km = _estimar_km(numero(datos.get("bateria_util_kwh")), numero(datos.get("consumo_electrico_num")))
        if km:
            estimacion = f"≈ {km} km (estimación por batería útil y consumo)"
            coche["autonomia_electrica_estimada"] = estimacion
            if not coche.get("autonomia_electrica"):
                coche["autonomia_electrica"] = estimacion

        if tipo == Motorizacion.BEV:
            coche["autonomia_total"] = None

        elif tipo == Motorizacion.PHEV and not coche.get("autonomia_total"):
            autonomia_electrica = (
                numero(datos.get("autonomia_electrica_wltp_num"))
                or numero(coche.get("autonomia_electrica"))
            )
            autonomia_combustion = _estimar_km(
                numero(datos.get("deposito_litros")),
                numero(datos.get("consumo_combustible_bateria_descargada_num")),
            )
            if autonomia_electrica and autonomia_combustion:
                total = round(autonomia_electrica + autonomia_combustion)
                coche["autonomia_total"] = (
                    f"≈ {total} km (estimación: autonomía eléctrica WLTP "
                    "más autonomía con batería descargada)"
                )

    elif tipo in COMBUSTION:
        km = _estimar_km(numero(datos.get("deposito_litros")), numero(datos.get("consumo_combustible_num")))
        if km and not coche.get("autonomia_total"):
            coche["autonomia_total"] = f"≈ {km} km (estimación por depósito y consumo)"

    # En PHEV no se estima la autonomía total: el consumo WLTP ponderado
    # depende de la proporción de conducción eléctrica y puede inducir a error.

    for campo in CAMPOS_A_COPIAR:
        if datos.get(campo) and not coche.get(campo):
            coche[campo] = datos[campo]
