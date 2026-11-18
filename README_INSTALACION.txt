CAR ADVISOR AI BACKEND 5.1
=========================

Contenido
---------
Backend FastAPI modular compatible con el endpoint POST /api/recomendar.
No incluye .env, claves API, entornos virtuales ni cachés.

Requisitos
----------
Python 3.10 o superior.

Instalación en Chromebook / Linux
---------------------------------
1. Copia el ZIP a ~/car_advisor.
2. Desde el terminal:

   cd ~/car_advisor
   python3 -m zipfile -e ~/Downloads/car-advisor-backend-v5.1.zip .

   (Si el ZIP está en otra carpeta, cambia únicamente esa ruta.)

3. Activa tu entorno virtual existente:

   source venv/bin/activate

4. Instala/actualiza dependencias:

   pip install -r requirements.txt

5. Comprueba que tu archivo .env sigue en ~/car_advisor y contiene:

   ANTHROPIC_API_KEY=tu_clave
   TAVILY_API_KEY=tu_clave
   ANTHROPIC_MODEL=claude-sonnet-4-5
   CORS_ORIGINS=*

   No compartas ni subas ese archivo.

6. Comprueba sintaxis e inicia el servidor:

   python -m compileall -q app main.py
   uvicorn main:app --reload --host 0.0.0.0 --port 8000

Endpoints
---------
GET  /api/health
GET  /api/config
POST /api/recomendar

Notas
-----
- La app mantiene la respuesta bajo la clave "resultado".
- Las cifras WLTP y las estimaciones se distinguen en los textos.
- "fuentes_tecnicas" contiene enlaces de las fuentes consultadas; no implica
  que cada enlace respalde individualmente todos los campos de la ficha.
- Después de instalar, realiza una petición real de prueba para validar la
  calidad de los resultados devueltos por Anthropic y Tavily en ese momento.
