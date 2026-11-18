import re
from enum import Enum


class Motorizacion(str, Enum):
    BEV = "BEV"
    PHEV = "PHEV"
    HEV = "HEV"
    MHEV = "MHEV"
    DIESEL = "DIESEL"
    GASOLINA = "GASOLINA"
    DESCONOCIDA = "DESCONOCIDA"


# El orden importa: lo más específico primero.
_PATRONES: list[tuple[str, Motorizacion]] = [
    (r"phev|plug.?in|enchufable|rechargeable hybrid|e-hybrid", Motorizacion.PHEV),
    (r"\bbev\b|100\s*%\s*electric|el[ée]ctrico puro|fully electric|battery electric", Motorizacion.BEV),
    (r"mild.?hybrid|\bmhev\b|micro.?hybrid", Motorizacion.MHEV),
    (r"\bhev\b|full hybrid|self.?charging hybrid|h[íi]brido no enchufable", Motorizacion.HEV),
    (r"\bhybrid\b|h[íi]brido", Motorizacion.HEV),
    (r"diesel|di[ée]sel|tdi|bluehdi|dci|cdti", Motorizacion.DIESEL),
    (r"petrol|gasoline|gasolina|tsi|tce|puretech", Motorizacion.GASOLINA),
]

COMBUSTION = {Motorizacion.GASOLINA, Motorizacion.DIESEL, Motorizacion.HEV, Motorizacion.MHEV}

_FUEL_FIELDS = "WLTP fuel consumption l/100 km fuel tank capacity litres total driving range"

CAMPOS_BUSQUEDA: dict[Motorizacion, str] = {
    Motorizacion.BEV: "WLTP electric range usable battery capacity kWh electricity consumption kWh/100 km",
    Motorizacion.PHEV: "WLTP electric-only range fuel tank capacity litres charge sustaining mode battery depleted fuel consumption l/100 km battery empty consumption",
    Motorizacion.HEV: _FUEL_FIELDS,
    Motorizacion.MHEV: _FUEL_FIELDS,
    Motorizacion.DIESEL: "WLTP diesel consumption l/100 km fuel tank capacity litres driving range",
    Motorizacion.GASOLINA: "WLTP petrol consumption l/100 km fuel tank capacity litres driving range",
    Motorizacion.DESCONOCIDA: "WLTP fuel consumption l/100 km electric range battery capacity fuel tank capacity litres",
}

CAMPOS_FALLBACK: dict[Motorizacion, str] = {
    Motorizacion.BEV: "electric WLTP range usable battery kWh net capacity consumption kWh/100km",
    Motorizacion.PHEV: "electric-only WLTP range fuel tank capacity litres charge sustaining battery depleted fuel consumption l/100km",
}
CAMPOS_FALLBACK_DEFECTO = "WLTP combined fuel consumption l/100km fuel tank capacity litres"

_CONSUMO = ("l/100", "litres/100", "liter/100", "consommation", "verbruik", "verbrauch")

# Cada tupla es un grupo: debe aparecer al menos un término de CADA grupo.
SENALES_REQUERIDAS: dict[Motorizacion, tuple[tuple[str, ...], ...]] = {
    Motorizacion.BEV: (
        ("kwh/100", "kwh / 100", "kwh per 100", "battery", "batterie", "batterij", "usable capacity"),
        ("wltp", "km", "range", "autonomie", "reichweite", "actieradius"),
    ),
    Motorizacion.PHEV: (
        _CONSUMO,
        ("electric range", "electric-only", "e-reichweite", "autonomie électrique", "elektrisch bereik", "wltp"),
        ("tank", "réservoir", "reservoir", "tankinhoud", "fuel tank", "litres"),
        ("charge sustaining", "charge-sustaining", "battery depleted", "battery empty",
         "depleted battery", "batterie déchargée", "batterij leeg", "batería descargada"),
    ),
}
SENALES_DEFECTO = (
    _CONSUMO,
    ("tank", "réservoir", "reservoir", "tankinhoud", "litres", "liter"),
)


def clasificar_motorizacion(coche: dict) -> Motorizacion:
    texto = " ".join(
        str(coche.get(k) or "") for k in ("tipo_motor", "modelo", "motorizacion")
    ).lower()
    for patron, tipo in _PATRONES:
        if re.search(patron, texto):
            return tipo
    return Motorizacion.DESCONOCIDA
