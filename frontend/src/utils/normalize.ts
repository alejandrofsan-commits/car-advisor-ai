import { COUNTRIES, DEFAULT_COUNTRY, DEFAULT_LANGUAGE, LANGUAGES } from "../constants";
import type { Car, HistoryItem, Preferences, Recommendation, Spec } from "../types";
import { getPowertrain } from "./specs";

/**
 * Los datos de la API y de AsyncStorage no son de fiar: aquí se validan y se
 * convierten a los tipos de la app, de modo que la UI no necesite comprobaciones.
 */

type RawRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is RawRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const toSpec = (value: unknown): Spec => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return toText(value) || null;
};

const toTextList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(toText).filter(Boolean) : [];

const isHttpUrl = (value: unknown): value is string =>
  typeof value === "string" && /^https?:\/\//i.test(value);

export function normalizeCar(raw: unknown): Car | null {
  if (!isRecord(raw)) return null;

  const marca = toText(raw.marca);
  const modelo = toText(raw.modelo);
  if (!marca && !modelo) return null;

  const tipoMotor = toText(raw.tipo_motor) || null;
  const powertrain = getPowertrain(tipoMotor);
  // Campos de versiones antiguas del backend que pueden seguir en el historial.
  const legacyRange = toSpec(raw.autonomia);
  const legacyConsumption = toSpec(raw.consumo);

  return {
    marca,
    modelo,
    precio_estimado: toSpec(raw.precio_estimado),
    tipo_motor: tipoMotor,
    autonomia_total: toSpec(raw.autonomia_total) ?? (powertrain === "OTHER" ? legacyRange : null),
    autonomia_electrica: toSpec(raw.autonomia_electrica) ?? (powertrain === "BEV" ? legacyRange : null),
    autonomia_electrica_estimada: toSpec(raw.autonomia_electrica_estimada),
    consumo_combustible: toSpec(raw.consumo_combustible) ?? legacyConsumption,
    consumo_electrico: toSpec(raw.consumo_electrico),
    potencia: toSpec(raw.potencia),
    maletero: toSpec(raw.maletero),
    imagen: typeof raw.imagen === "string" && raw.imagen.startsWith("https://") ? raw.imagen : null,
    ventajas: toTextList(raw.ventajas),
    inconvenientes: toTextList(raw.inconvenientes),
    motivo_recomendacion: toText(raw.motivo_recomendacion),
    fuentes_tecnicas: Array.isArray(raw.fuentes_tecnicas) ? raw.fuentes_tecnicas.filter(isHttpUrl) : [],
  };
}

export function normalizeRecommendation(raw: unknown): Recommendation | null {
  if (!isRecord(raw) || !Array.isArray(raw.coches)) return null;

  const coches = raw.coches.map(normalizeCar).filter((car): car is Car => car !== null);
  if (!coches.length) return null;

  return { resumen: toText(raw.resumen), coches, moneda: toText(raw.moneda) || null };
}

export function normalizeHistoryItem(raw: unknown): HistoryItem | null {
  if (!isRecord(raw)) return null;

  const id = toText(raw.id);
  const resultado = normalizeRecommendation(raw.resultado);
  if (!id || !resultado) return null;

  return { id, createdAt: resolveCreatedAt(raw.createdAt, id), query: toText(raw.query), resultado };
}

/** Las entradas antiguas no guardaban fecha ISO, pero su id era un timestamp. */
function resolveCreatedAt(createdAt: unknown, id: string): string {
  if (typeof createdAt === "string" && !Number.isNaN(Date.parse(createdAt))) return createdAt;
  const fromId = new Date(Number(id));
  return (Number.isNaN(fromId.getTime()) ? new Date() : fromId).toISOString();
}

export function normalizePreferences(raw: unknown): Preferences {
  const record = isRecord(raw) ? raw : {};
  return {
    pais: COUNTRIES.find((country) => country.code === record.pais)?.code ?? DEFAULT_COUNTRY.code,
    idioma: LANGUAGES.find((language) => language.code === record.idioma)?.code ?? DEFAULT_LANGUAGE.code,
  };
}
