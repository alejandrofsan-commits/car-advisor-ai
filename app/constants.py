def _market(name: str, currency: str, symbol: str) -> dict:
    return {"name": name, "currency": currency, "symbol": symbol, "market": name}


COUNTRIES: dict[str, dict] = {
    "BE": _market("Belgium", "EUR", "€"),
    "ES": _market("Spain", "EUR", "€"),
    "FR": _market("France", "EUR", "€"),
    "NL": _market("Netherlands", "EUR", "€"),
    "DE": _market("Germany", "EUR", "€"),
    "IT": _market("Italy", "EUR", "€"),
    "PT": _market("Portugal", "EUR", "€"),
    "GB": _market("United Kingdom", "GBP", "£"),
    "CH": _market("Switzerland", "CHF", "CHF"),
    "AT": _market("Austria", "EUR", "€"),
    "LU": _market("Luxembourg", "EUR", "€"),
    "IE": _market("Ireland", "EUR", "€"),
    "US": _market("United States", "USD", "$"),
}

LANGUAGES: dict[str, str] = {
    "es": "Spanish", "en": "English", "fr": "French", "nl": "Dutch", "de": "German",
}

DEFAULT_COUNTRY = "BE"
DEFAULT_LANGUAGE = "es"
