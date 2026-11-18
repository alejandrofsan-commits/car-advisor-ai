import json
import re
from typing import Any, Iterable, Optional


def extraer_json(texto: str) -> dict:
    """Extrae el primer objeto JSON aunque venga rodeado de ``` o de texto."""
    texto = re.sub(r"^```(?:json)?\s*|\s*```$", "", texto.strip())
    try:
        return json.loads(texto)
    except json.JSONDecodeError:
        inicio, fin = texto.find("{"), texto.rfind("}")
        if inicio == -1 or fin <= inicio:
            raise
        return json.loads(texto[inicio:fin + 1])


def respuesta_texto(mensaje) -> str:
    return "".join(b.text for b in mensaje.content if hasattr(b, "text")).strip()


def numero(valor: Any) -> Optional[float]:
    """Convierte números explícitos; no extrae cifras arbitrarias de frases."""
    if isinstance(valor, bool):
        return None
    if isinstance(valor, (int, float)):
        return float(valor)
    if isinstance(valor, str):
        texto = valor.strip().replace(" ", "")
        if re.fullmatch(r"[+-]?\d+(?:[.,]\d+)?", texto):
            try:
                return float(texto.replace(",", "."))
            except ValueError:
                return None
    return None


def contiene_alguno(texto: str, terminos: Iterable[str]) -> bool:
    return any(t in texto for t in terminos)
