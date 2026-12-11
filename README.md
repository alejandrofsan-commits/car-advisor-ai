# Car Advisor AI

AI-powered automotive research and recommendation platform.

## Overview
Car Advisor AI combines large language models and web search to generate personalised vehicle recommendations and structure automotive technical information.

## Architecture
- **Backend:** Python, FastAPI, Pydantic.
- **Frontend:** React Native, Expo, TypeScript.
- **AI:** Anthropic Claude.
- **Web research:** Tavily.
- **Deployment:** Render.
- **Communication:** REST API.

## Features
- Personalised vehicle recommendations.
- Automotive web research and technical data enrichment.
- Comparison of two recommended vehicles.
- Distinction between official WLTP figures and estimates.
- Local storage of preferences and application history.
- Multi-country and multi-language configuration.

## API
- `GET /api/health` — Health check.
- `GET /api/config` — Application configuration.
- `POST /api/recomendar` — Vehicle recommendations.

## Local setup

### Backend
Install dependencies with `pip install -r requirements.txt`.

Configure the following environment variables in `.env`:
- `ANTHROPIC_API_KEY`
- `TAVILY_API_KEY`
- `ANTHROPIC_MODEL`
- `CORS_ORIGINS`

Start with `uvicorn main:app --reload`.

### Frontend
Run `cd frontend && npm install && npx expo start`.

Set `EXPO_PUBLIC_API_URL` to configure the backend URL.

## Data limitations
AI-generated research and external sources may contain incomplete or inaccurate information. Vehicle prices, specifications and availability should be independently checked. Source links identify consulted sources but do not necessarily verify every individual field.

## Project
An independent project exploring practical applications of AI, LLM integration, web research and cross-platform mobile development.
