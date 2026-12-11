import json

ENRICHMENT_SCHEMA = {
    "vehiculos": [{
        "indice": 0,
        "tipo_motor": None,
        "anio_modelo": None,
        "generacion": None,
        "version_exacta": None,
        "autonomia_total_oficial": None,
        "autonomia_electrica_wltp": None,
        "autonomia_electrica_wltp_num": None,
        "consumo_combustible": None,
        "consumo_combustible_num": None,
        "consumo_combustible_bateria_descargada_num": None,
        "consumo_electrico": None,
        "consumo_electrico_num": None,
        "deposito_litros": None,
        "bateria_util_kwh": None,
        "potencia": None,
        "maletero": None,
        "precio_estimado": None,
        "fuentes": [],
    }]
}

RECOMMENDATION_SCHEMA = (
    '{"resumen":"...", "coches":[{"marca":"...", "modelo":"exact model/version", "anio_modelo":null, "generacion":null, "version_exacta":null, '
    '"precio_estimado":null, "tipo_motor":null, "autonomia_total":null, "autonomia_electrica":null, '
    '"consumo_combustible":null, "consumo_electrico":null, "potencia":null, "maletero":null, '
    '"ventajas":[], "inconvenientes":[], "motivo_recomendacion":"...", "fuentes":[]}]}'
)


def recommendation_prompt(market: dict, language_name: str) -> str:
    m, cur = market["market"], market["currency"]
    return f"""You are an independent automotive advisor for the {m} market.
Respond in {language_name}. Recommend exactly TWO vehicles that genuinely match the user's requirements.
Use versions sold or officially available in {m}. Prices must be in {cur} and refer to that market.
Identify model year, generation and exact engine/trim for every recommendation when supported. Use null when uncertain.
Respect hard constraints: engine/fuel, body style, budget, seats, size and any explicit exclusions. Never silently replace a requested requirement.
For tipo_motor, identify the exact category whenever possible: BEV, PHEV (plug-in hybrid), HEV (full hybrid, not plug-in), MHEV (mild hybrid), petrol or diesel. Never use the generic label "hybrid" if the supplied research distinguishes the type.
Do not invent prices or technical figures. Use null when unsupported; technical data will be researched separately.
If no exact match exists, say so clearly and explain the closest alternatives.
Return ONLY valid JSON in this structure:
{RECOMMENDATION_SCHEMA}
Do not include image URLs. Do not invent source URLs."""


def enrichment_prompt(market: dict, language_name: str) -> str:
    return f"""You are a meticulous automotive specification researcher. Respond in {language_name}.
Extract data for BOTH exact vehicle versions from the supplied source snippets. Do not mix generations, model years, engines or trims.
Use only figures explicitly supported by the supplied sources. Never guess.
- Prefer official manufacturer technical sheets and WLTP values from any relevant market; then ADAC, EV Database and reputable automotive publications.
- Identify the exact powertrain first: BEV, PHEV, HEV, MHEV, petrol or diesel. Do not treat all hybrids as plug-in hybrids.
- For BEV: electric WLTP range, usable battery kWh and electricity consumption kWh/100 km.
- For PHEV: electric-only WLTP range, numeric electric range, fuel tank litres, and fuel consumption in charge-sustaining mode (battery depleted), explicitly distinguishing it from weighted combined WLTP consumption. Extract the battery-depleted consumption only when explicitly supported by a source. Never confuse electric-only range with total range.
- For HEV/MHEV/petrol/diesel: combined WLTP fuel consumption l/100 km and fuel tank litres; total range only if explicitly published.
- Search snippets may contain multiple generations or trims: use figures only when they match the exact generation, model year, engine and version. If uncertain, return null.
- Extract anio_modelo, generacion and version_exacta only when supported by the supplied sources.
- autonomia_total_oficial must contain only a total range explicitly declared by the manufacturer. Never confuse it with electric WLTP range or a calculated estimate.
- Never combine technical figures from different generations or versions.
- Return numeric values in *_num / tank / battery fields only when directly supported by sources. For PHEV, autonomia_electrica_wltp_num must be the numeric electric WLTP range and consumo_combustible_bateria_descargada_num must be the fuel consumption with the battery depleted (charge-sustaining mode), not weighted combined consumption. Do not calculate ranges here.
- If a figure is missing, return null.
- Price must refer to {market['market']} and currency {market['currency']}.
- Include only exact URLs present in each vehicle's search results.
Return ONLY valid JSON matching this structure: {json.dumps(ENRICHMENT_SCHEMA)}
The array must contain one object per supplied vehicle, with its matching indice (0 or 1)."""
