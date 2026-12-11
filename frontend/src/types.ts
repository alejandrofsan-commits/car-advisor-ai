export type CountryCode =
  | "BE" | "ES" | "FR" | "NL" | "DE" | "IT" | "PT"
  | "GB" | "CH" | "AT" | "LU" | "IE" | "US";
export type LanguageCode = "es" | "en" | "fr" | "nl" | "de";
export type CurrencyCode = "EUR" | "GBP" | "CHF" | "USD";
export type TabKey = "search" | "compare" | "history" | "settings";
export type Powertrain = "BEV" | "PHEV" | "OTHER";

/** Dato técnico tal como llega del backend: texto, número o ausente. */
export type Spec = string | number | null;

export interface Country {
  code: CountryCode;
  label: string;
  flag: string;
  currency: CurrencyCode;
}

export interface Language {
  code: LanguageCode;
  label: string;
  locale: string;
}

export interface Car {
  marca: string;
  modelo: string;
  precio_estimado: Spec;
  tipo_motor: string | null;
  autonomia_total: Spec;
  autonomia_electrica: Spec;
  autonomia_electrica_estimada: Spec;
  consumo_combustible: Spec;
  consumo_electrico: Spec;
  potencia: Spec;
  maletero: Spec;
  imagen: string | null;
  ventajas: string[];
  inconvenientes: string[];
  motivo_recomendacion: string;
  fuentes_tecnicas: string[];
}

export interface Recommendation {
  resumen: string;
  coches: Car[];
  moneda: string | null;
}

export interface HistoryItem {
  id: string;
  /** Fecha ISO 8601; se formatea al mostrarla. */
  createdAt: string;
  query: string;
  resultado: Recommendation;
}

export interface Preferences {
  pais: CountryCode;
  idioma: LanguageCode;
}
