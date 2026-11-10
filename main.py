
import os
import json
import re
import unicodedata

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from anthropic import Anthropic
from tavily import TavilyClient


# ==========================================================
# CONFIGURACION
# ==========================================================

load_dotenv()

MODEL = "claude-sonnet-5"

if not os.getenv("ANTHROPIC_API_KEY"):
    raise RuntimeError("Falta ANTHROPIC_API_KEY en .env")

if not os.getenv("TAVILY_API_KEY"):
    raise RuntimeError("Falta TAVILY_API_KEY en .env")

anthropic_client = Anthropic(
    api_key=os.getenv("ANTHROPIC_API_KEY")
)

tavily_client = TavilyClient(
    api_key=os.getenv("TAVILY_API_KEY")
)

app = FastAPI(
    title="Car Advisor AI",
    version="3.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PeticionUsuario(BaseModel):
    gustos: str


# ==========================================================
# UTILIDADES
# ==========================================================

def normalizar(texto):
    texto = unicodedata.normalize("NFKD", str(texto))
    texto = "".join(
        c for c in texto
        if not unicodedata.combining(c)
    )
    return re.sub(
        r"[^a-z0-9]+",
        " ",
        texto.lower()
    ).strip()


def extraer_json(texto):
    texto = texto.strip()

    if texto.startswith("```"):
        texto = re.sub(
            r"^```(?:json)?\s*",
            "",
            texto
        )
        texto = re.sub(
            r"\s*```$",
            "",
            texto
        )

    return json.loads(texto)


def respuesta_texto(mensaje):
    return "".join(
        bloque.text
        for bloque in mensaje.content
        if hasattr(bloque, "text")
    ).strip()


# ==========================================================
# BUSQUEDA DE INFORMACION
# ==========================================================

def buscar_informacion(query):
    try:
        respuesta = tavily_client.search(
            query=query,
            max_results=5,
            search_depth="advanced"
        )

        resultados = []

        for item in respuesta.get("results", []):
            resultados.append({
                "url": item.get("url", ""),
                "contenido": item.get("content", ""),
                "titulo": item.get("title", "")
            })

        return resultados

    except Exception as e:
        print("ERROR TAVILY:", repr(e))
        return []


# ==========================================================
# BUSQUEDA DE DATOS TECNICOS
# ==========================================================

def buscar_datos_tecnicos(marca, modelo):

    consulta = (
        f'"{marca} {modelo}" exact version European specifications '
        'WLTP range power kW hp boot capacity litres price'
    )

    return buscar_informacion(consulta)


def enriquecer_datos_tecnicos(coche):

    marca = coche.get("marca", "")
    modelo = coche.get("modelo", "")

    if not marca or not modelo:
        coche["fuentes_tecnicas"] = []
        return coche

    resultados = buscar_datos_tecnicos(
        marca,
        modelo
    )

    if not resultados:
        coche["fuentes_tecnicas"] = []
        return coche

    prompt = """
Eres un especialista en especificaciones técnicas de automóviles.

Analiza exclusivamente las fuentes proporcionadas.

Debes identificar la versión y motorización exactas.
No mezcles especificaciones de distintas versiones.
No inventes cifras ni completes datos por intuición.

Si un dato no está respaldado por las fuentes, devuelve null.

Devuelve EXCLUSIVAMENTE JSON válido:

{
  "autonomia": null,
  "potencia": null,
  "maletero": null,
  "tipo_motor": null,
  "precio_estimado": null,
  "fuentes": []
}

REGLAS:

- Autonomía: prioriza WLTP en kilómetros.
- Potencia: indica CV y kW cuando sea posible.
- Maletero: litros.
- Precio: indica moneda y si es precio de tarifa o estimado.
- No confundas autonomía WLTP con autonomía real.
- No mezcles datos de versiones diferentes.
- Las fuentes deben ser URLs exactas presentes en el contexto.
- Si hay contradicciones, no elijas una cifra arbitrariamente.
"""

    contexto = json.dumps(
        resultados,
        ensure_ascii=False
    )

    try:
        mensaje = anthropic_client.messages.create(
            model=MODEL,
            max_tokens=1200,
            system=prompt,
            messages=[
                {
                    "role": "user",
                    "content": (
                        f"Vehículo: {marca} {modelo}\n\n"
                        f"Información encontrada:\n{contexto}"
                    )
                }
            ]
        )

        tecnico = extraer_json(
            respuesta_texto(mensaje)
        )

        urls_disponibles = {
            item["url"]
            for item in resultados
            if item.get("url")
        }

        for campo in [
            "autonomia",
            "potencia",
            "maletero",
            "tipo_motor",
            "precio_estimado"
        ]:
            valor = tecnico.get(campo)

            if valor is not None and valor != "":
                coche[campo] = valor

        coche["fuentes_tecnicas"] = [
            url
            for url in tecnico.get("fuentes", [])
            if isinstance(url, str)
            and url in urls_disponibles
        ]

    except Exception as e:
        print(
            f"ERROR DATOS TECNICOS {marca} {modelo}:",
            repr(e)
        )
        coche["fuentes_tecnicas"] = []

    return coche


# ==========================================================
# BUSQUEDA DE IMAGENES
# ==========================================================

def buscar_imagen_coche(marca, modelo):

    consulta = (
        f"{marca} {modelo} official exterior car photos"
    )

    try:
        respuesta = tavily_client.search(
            query=consulta,
            max_results=5,
            include_images=True
        )

        imagenes = respuesta.get("images", [])

        for imagen in imagenes:

            if isinstance(imagen, str):
                url = imagen

            elif isinstance(imagen, dict):
                url = imagen.get("url", "")

            else:
                continue

            if not isinstance(url, str):
                continue

            if url.startswith("http://"):
                url = "https://" + url[7:]

            if url.startswith("https://"):
                print(
                    f"Imagen encontrada: {marca} {modelo}"
                )
                return url

        print(
            f"Sin imagen para {marca} {modelo}"
        )

        return None

    except Exception as e:
        print(
            f"ERROR IMAGEN {marca} {modelo}:",
            repr(e)
        )
        return None


# ==========================================================
# ENDPOINTS
# ==========================================================

@app.get("/")
async def leer_web():

    try:
        with open(
            "index.html",
            "r",
            encoding="utf-8"
        ) as archivo:

            return HTMLResponse(
                archivo.read()
            )

    except FileNotFoundError:

        raise HTTPException(
            status_code=404,
            detail="No se encuentra index.html"
        )


@app.get("/api/health")
async def health():

    return {
        "status": "ok",
        "application": "Car Advisor AI",
        "version": "3.0"
    }


# ==========================================================
# RECOMENDADOR PRINCIPAL
# ==========================================================

@app.post("/api/recomendar")
async def recomendar_coche(datos: PeticionUsuario):

    if not datos.gustos.strip():

        raise HTTPException(
            status_code=400,
            detail="Debes indicar qué coche buscas."
        )

    try:

        # 1. BUSCAR INFORMACION DEL MERCADO

        consulta = (
            "European car market current prices "
            "specifications and models "
            + datos.gustos
        )

        informacion = buscar_informacion(
            consulta
        )

        if not informacion:

            raise HTTPException(
                status_code=502,
                detail="No se pudo obtener información del mercado."
            )

        contexto = json.dumps(
            informacion,
            ensure_ascii=False
        )

        # 2. SELECCIONAR LOS VEHICULOS

        prompt_sistema = """
Eres un experto analista automovilístico europeo.

Recomienda exactamente DOS vehículos que encajen
con las necesidades del usuario.

Prioriza:
- Mercado europeo.
- Versiones comercializadas en Europa.
- Precios realistas.
- Adecuación al presupuesto.
- Necesidades concretas del usuario.

No inventes especificaciones.

Si no conoces un dato con suficiente respaldo,
devuelve null.

Devuelve EXCLUSIVAMENTE JSON válido.
No utilices markdown ni bloques de código.

Estructura:

{
  "resumen": "Explicación de la selección",
  "coches": [
    {
      "marca": "Marca",
      "modelo": "Modelo y versión",
      "precio_estimado": null,
      "tipo_motor": null,
      "autonomia": null,
      "potencia": null,
      "maletero": null,
      "ventajas": [],
      "inconvenientes": [],
      "motivo_recomendacion": "Explicación",
      "fuentes": []
    }
  ]
}

No incluyas imágenes.
Se buscarán individualmente después.
No inventes URLs de fuentes.
"""

        mensaje = anthropic_client.messages.create(
            model=MODEL,
            max_tokens=4000,
            system=prompt_sistema,
            messages=[
                {
                    "role": "user",
                    "content": (
                        f"Necesidades del usuario:\n"
                        f"{datos.gustos}\n\n"
                        f"Información del mercado:\n{contexto}"
                    )
                }
            ]
        )

        resultado = extraer_json(
            respuesta_texto(mensaje)
        )

        coches = resultado.get("coches")

        if not isinstance(coches, list) or len(coches) != 2:

            raise ValueError(
                "Claude no ha devuelto exactamente dos vehículos."
            )

        # 3. ENRIQUECER CADA VEHICULO

        for coche in coches:

            if not isinstance(coche, dict):
                continue

            marca = coche.get("marca", "")
            modelo = coche.get("modelo", "")

            if not marca or not modelo:
                coche["imagen"] = None
                coche["fuentes_tecnicas"] = []
                continue

            # Buscar datos técnicos específicos
            coche = enriquecer_datos_tecnicos(
                coche
            )

            # Buscar imagen independiente
            coche["imagen"] = buscar_imagen_coche(
                marca,
                modelo
            )

        return {
            "resultado": resultado
        }

    except HTTPException:
        raise

    except json.JSONDecodeError as e:

        print("ERROR JSON:", repr(e))

        raise HTTPException(
            status_code=502,
            detail="La IA no ha devuelto JSON válido."
        )

    except Exception as e:

        print("ERROR GENERAL:", repr(e))

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
