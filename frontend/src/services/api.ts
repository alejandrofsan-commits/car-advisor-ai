import { API_URL, REQUEST_TIMEOUT_MS } from "../config";
import type { CountryCode, LanguageCode, Recommendation } from "../types";
import { normalizeRecommendation } from "../utils/normalize";

export type ApiErrorKind = "timeout" | "network" | "server" | "invalid";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** Mensaje devuelto por el servidor, si lo hay. */
  readonly detail?: string;

  constructor(kind: ApiErrorKind, detail?: string) {
    super(detail ?? kind);
    this.name = "ApiError";
    this.kind = kind;
    this.detail = detail;
  }
}

export interface RecommendationRequest {
  gustos: string;
  pais: CountryCode;
  idioma: LanguageCode;
}

export async function fetchRecommendation(request: RecommendationRequest): Promise<Recommendation> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}/api/recomendar`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    // Un 502 del proxy puede devolver HTML: no asumimos que el cuerpo sea JSON.
    const payload: unknown = await response.json().catch(() => null);
    const body = (payload ?? {}) as { detail?: unknown; resultado?: unknown };

    if (!response.ok) {
      throw new ApiError("server", typeof body.detail === "string" ? body.detail : undefined);
    }

    const recommendation = normalizeRecommendation(body.resultado);
    if (!recommendation) throw new ApiError("invalid");
    return recommendation;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(controller.signal.aborted ? "timeout" : "network");
  } finally {
    clearTimeout(timer);
  }
}
