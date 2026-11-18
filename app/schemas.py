from pydantic import BaseModel, Field, field_validator

from app.constants import COUNTRIES, DEFAULT_COUNTRY, DEFAULT_LANGUAGE, LANGUAGES


class PeticionUsuario(BaseModel):
    gustos: str = Field(min_length=1, max_length=4000)
    pais: str = DEFAULT_COUNTRY
    idioma: str = DEFAULT_LANGUAGE

    @field_validator("gustos")
    @classmethod
    def gustos_no_vacio(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Describe qué coche buscas.")
        return v

    @field_validator("pais")
    @classmethod
    def pais_valido(cls, v: str) -> str:
        v = v.upper()
        if v not in COUNTRIES:
            raise ValueError("País no compatible.")
        return v

    @field_validator("idioma")
    @classmethod
    def idioma_valido(cls, v: str) -> str:
        v = v.lower()
        if v not in LANGUAGES:
            raise ValueError("Idioma no compatible.")
        return v
