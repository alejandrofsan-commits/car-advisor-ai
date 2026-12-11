import type { Country, CurrencyCode, Language } from "./types";

export const COUNTRIES: readonly Country[] = [
  { code: "BE", label: "Bélgica", flag: "🇧🇪", currency: "EUR" },
  { code: "ES", label: "España", flag: "🇪🇸", currency: "EUR" },
  { code: "FR", label: "Francia", flag: "🇫🇷", currency: "EUR" },
  { code: "NL", label: "Países Bajos", flag: "🇳🇱", currency: "EUR" },
  { code: "DE", label: "Alemania", flag: "🇩🇪", currency: "EUR" },
  { code: "IT", label: "Italia", flag: "🇮🇹", currency: "EUR" },
  { code: "PT", label: "Portugal", flag: "🇵🇹", currency: "EUR" },
  { code: "GB", label: "Reino Unido", flag: "🇬🇧", currency: "GBP" },
  { code: "CH", label: "Suiza", flag: "🇨🇭", currency: "CHF" },
  { code: "AT", label: "Austria", flag: "🇦🇹", currency: "EUR" },
  { code: "LU", label: "Luxemburgo", flag: "🇱🇺", currency: "EUR" },
  { code: "IE", label: "Irlanda", flag: "🇮🇪", currency: "EUR" },
  { code: "US", label: "Estados Unidos", flag: "🇺🇸", currency: "USD" },
];

export const LANGUAGES: readonly Language[] = [
  { code: "es", label: "Español", locale: "es-ES" },
  { code: "en", label: "English", locale: "en-GB" },
  { code: "fr", label: "Français", locale: "fr-BE" },
  { code: "nl", label: "Nederlands", locale: "nl-BE" },
  { code: "de", label: "Deutsch", locale: "de-DE" },
];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  EUR: "€",
  GBP: "£",
  USD: "$",
  CHF: "CHF",
};

export const DEFAULT_COUNTRY = COUNTRIES[0];
export const DEFAULT_LANGUAGE = LANGUAGES[0];
