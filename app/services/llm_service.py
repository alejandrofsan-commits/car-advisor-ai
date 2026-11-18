import json
import logging

from app.clients import get_anthropic
from app.config import get_settings
from app.exceptions import InvalidAIResponseError
from app.utils.parsing import extraer_json, respuesta_texto

logger = logging.getLogger(__name__)


def pedir_json(system: str, user: str, max_tokens: int) -> dict:
    """Llama a Claude y devuelve la respuesta parseada como JSON."""
    msg = get_anthropic().messages.create(
        model=get_settings().model,
        max_tokens=max_tokens,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    # Una respuesta truncada no debe convertirse silenciosamente en una ficha parcial.
    if getattr(msg, "stop_reason", None) == "max_tokens":
        logger.warning("Respuesta de Claude truncada al alcanzar max_tokens=%s", max_tokens)
        raise InvalidAIResponseError("La respuesta técnica de la IA ha quedado incompleta.")
    try:
        return extraer_json(respuesta_texto(msg))
    except json.JSONDecodeError as exc:
        logger.error("Respuesta de la IA no es JSON válido: %r", exc)
        raise InvalidAIResponseError("La IA no ha devuelto JSON válido.") from exc
