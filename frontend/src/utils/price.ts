import type { Spec } from "../types";

/** Por encima de este importe asumimos un error de origen (p. ej. 4.499.052.000 €). */
const MAX_REASONABLE_CAR_PRICE = 10_000_000;
const AMOUNT_PATTERN = /\d[\d.,\s']*/g;
const RANGE_PATTERN = /[-–—]|(?:^|\s)(?:a|to|hasta|à|tot|bis)(?=\s|$)/i;

export interface PriceFormat {
  currency: string;
  locale: string;
}

const isValidAmount = (amount: number): boolean =>
  Number.isFinite(amount) && amount > 0 && amount <= MAX_REASONABLE_CAR_PRICE;

/** Convierte "44.800,50", "44,800.50", "44.800" o "44990.000" a un formato que entiende Number(). */
function toNumericString(token: string): string {
  const hasDot = token.includes(".");
  const hasComma = token.includes(",");

  if (hasDot && hasComma) {
    // Con ambos separadores, el último es el decimal.
    const decimalIndex = Math.max(token.lastIndexOf("."), token.lastIndexOf(","));
    const integerPart = token.slice(0, decimalIndex).replace(/[.,]/g, "");
    const decimalPart = token.slice(decimalIndex + 1);
    return decimalPart ? `${integerPart}.${decimalPart}` : integerPart;
  }
  if (!hasDot && !hasComma) return token;

  const groups = token.split(hasDot ? "." : ",");
  const [whole, ...rest] = groups;

  if (rest.length > 1) {
    // 1.234.567 es agrupación de miles; en otro caso el último grupo son decimales.
    if (rest.every((group) => group.length === 3)) return groups.join("");
    const decimals = rest[rest.length - 1];
    const integerPart = groups.slice(0, -1).join("");
    return decimals ? `${integerPart}.${decimals}` : integerPart;
  }

  const fraction = rest[0];
  if (!fraction) return whole;
  // 44.800 son miles; 44990.000 es 44.990 con decimales.
  if (fraction.length === 3 && whole.length <= 3) return `${whole}${fraction}`;
  return `${whole || "0"}.${fraction}`;
}

export function parseAmount(input: string | number): number | null {
  if (typeof input === "number") return isValidAmount(input) ? input : null;

  const token = input.replace(/[^0-9.,]/g, "");
  if (!/\d/.test(token)) return null;

  const amount = Number(toNumericString(token));
  return isValidAmount(amount) ? amount : null;
}

const groupThousands = (amount: number): string =>
  new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(Math.round(amount));

function formatAmount(amount: number, { currency, locale }: PriceFormat): string {
  // Formato acordado para euros: punto de miles y símbolo al final.
  if (currency === "EUR") return `${groupThousands(amount)} €`;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(
      Math.round(amount)
    );
  } catch {
    return `${groupThousands(amount)} ${currency}`;
  }
}

/**
 * Formatea un precio o un intervalo ("38.000–45.000 €").
 * Devuelve null si el valor falta o no es un precio plausible.
 */
export function formatPrice(value: Spec | undefined, format: PriceFormat): string | null {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "number") {
    const amount = parseAmount(value);
    return amount === null ? null : formatAmount(amount, format);
  }

  const parsed = (value.match(AMOUNT_PATTERN) ?? []).map(parseAmount);
  if (parsed.includes(null)) return null;
  const amounts = parsed as number[];

  if (amounts.length === 1) return formatAmount(amounts[0], format);

  if (amounts.length === 2 && RANGE_PATTERN.test(value)) {
    const [from, to] = amounts;
    return format.currency === "EUR"
      ? `${groupThousands(from)}–${groupThousands(to)} €`
      : `${formatAmount(from, format)} – ${formatAmount(to, format)}`;
  }

  return null;
}
