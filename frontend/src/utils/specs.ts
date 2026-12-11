import type { Translations } from "../i18n";
import type { Car, Powertrain, Spec } from "../types";

const PLUG_IN_PATTERN = /phev|plug.?in|enchuf|rechargeable|stekker|oplaadbare/i;
const ELECTRIC_PATTERN =
  /\bbev\b|battery electric|fully electric|eléctrico puro|100\s*%\s*[eé]l[eé][ck]tri|vollelektrisch|volledig elektrisch|^(electric|eléctrico|électrique|elektrisch)$/i;

/** Única fuente de verdad para decidir qué datos de autonomía y consumo aplican. */
export function getPowertrain(tipoMotor: string | null | undefined): Powertrain {
  const motor = (tipoMotor ?? "").trim();
  if (PLUG_IN_PATTERN.test(motor)) return "PHEV";
  if (ELECTRIC_PATTERN.test(motor)) return "BEV";
  return "OTHER";
}

export function displaySpec(value: Spec | undefined, fallback: string): string {
  return value === null || value === undefined || value === "" ? fallback : String(value);
}

export interface SpecRow {
  label: string;
  value: Spec;
}

/** La autonomía y el consumo siempre aparecen; potencia y maletero solo si hay dato. */
export function getCarSpecs(car: Car, t: Translations): SpecRow[] {
  const rows: SpecRow[] = [{ label: t.motor, value: car.tipo_motor }];

  switch (getPowertrain(car.tipo_motor)) {
    case "BEV":
      rows.push(
        { label: t.electricRange, value: car.autonomia_electrica },
        { label: t.electricConsumption, value: car.consumo_electrico }
      );
      break;
    case "PHEV":
      rows.push(
        { label: t.range, value: car.autonomia_total },
        { label: t.electricRange, value: car.autonomia_electrica }
      );
      if (car.autonomia_electrica_estimada) {
        rows.push({ label: t.estimatedRange, value: car.autonomia_electrica_estimada });
      }
      rows.push(
        { label: t.consumption, value: car.consumo_combustible },
        { label: t.electricConsumption, value: car.consumo_electrico }
      );
      break;
    default:
      rows.push(
        { label: t.range, value: car.autonomia_total },
        { label: t.consumption, value: car.consumo_combustible }
      );
  }

  if (car.potencia) rows.push({ label: t.power, value: car.potencia });
  if (car.maletero) rows.push({ label: t.boot, value: car.maletero });
  return rows;
}

export type ComparableField =
  | "precio_estimado"
  | "tipo_motor"
  | "autonomia_total"
  | "autonomia_electrica"
  | "consumo_combustible"
  | "consumo_electrico"
  | "potencia"
  | "maletero";

export interface ComparisonField {
  key: ComparableField;
  label: string;
}

/** Filas de la comparativa que tienen sentido para los vehículos elegidos. */
export function getComparisonFields(cars: Car[], t: Translations): ComparisonField[] {
  const powertrains = cars.map((car) => getPowertrain(car.tipo_motor));
  const fields: ComparisonField[] = [
    { key: "precio_estimado", label: t.price },
    { key: "tipo_motor", label: t.motor },
    { key: "autonomia_total", label: t.range },
    { key: "autonomia_electrica", label: t.electricRange },
    { key: "consumo_combustible", label: t.consumption },
    { key: "consumo_electrico", label: t.electricConsumption },
    { key: "potencia", label: t.power },
    { key: "maletero", label: t.boot },
  ];

  return fields.filter(({ key }) => {
    if (key === "autonomia_total") return powertrains.some((powertrain) => powertrain !== "BEV");
    if (key === "autonomia_electrica") return powertrains.some((powertrain) => powertrain !== "OTHER");
    return cars.some((car) => Boolean(car[key]));
  });
}
