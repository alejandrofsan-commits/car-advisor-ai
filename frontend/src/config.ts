export const APP_NAME = "Car Advisor";

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "https://car-advisor-ai.onrender.com";

/** El servidor encadena varias búsquedas y puede arrancar en frío: damos margen antes de abortar. */
export const REQUEST_TIMEOUT_MS = 120_000;

/** Debe coincidir con el max_length de `gustos` en el backend. */
export const MAX_QUERY_LENGTH = 4000;

export const MAX_HISTORY_ITEMS = 50;
export const MAX_COMPARED_CARS = 2;
export const QUICK_IDEA_BUDGET = 45_000;

export const STORAGE_KEYS = {
  history: "car_advisor_history",
  preferences: "car_advisor_preferences",
} as const;
