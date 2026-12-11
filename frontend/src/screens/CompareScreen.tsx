import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { CarImage } from "../components/CarImage";
import { EmptyState } from "../components/EmptyState";
import { PrimaryButton } from "../components/PrimaryButton";
import { MAX_COMPARED_CARS } from "../config";
import { usePreferences } from "../context/PreferencesContext";
import { colors, common } from "../theme";
import type { Car, Recommendation } from "../types";
import { formatPrice } from "../utils/price";
import { displaySpec, getComparisonFields } from "../utils/specs";

interface Props {
  result: Recommendation | null;
  selected: readonly number[];
  currency: string;
  onGoToSearch: () => void;
}

export function CompareScreen({ result, selected, currency, onGoToSearch }: Props) {
  const { t, language } = usePreferences();

  const cars = result
    ? selected.map((index) => result.coches[index]).filter((car): car is Car => Boolean(car))
    : [];
  const canCompare = result !== null && cars.length === MAX_COMPARED_CARS;

  const priceOf = (car: Car) =>
    formatPrice(car.precio_estimado, { currency, locale: language.locale }) ?? t.noPrice;

  return (
    <>
      <Text style={common.kicker}>{t.compareKicker}</Text>
      <Text style={common.pageTitle}>{t.compare}</Text>
      <Text style={common.subtitle}>{t.compareTitle}</Text>

      {!canCompare ? (
        <EmptyState icon="⇄" title={t.compare} message={t.emptyCompare}>
          <PrimaryButton label={t.find} onPress={onGoToSearch} />
        </EmptyState>
      ) : (
        <View style={common.panel}>
          <Text style={common.calloutLabel}>{t.sideBySide}</Text>
          <Text style={common.sectionTitle}>{t.compareTitle}</Text>

          <View style={styles.header}>
            {cars.map((car, index) => (
              <View style={styles.column} key={`${car.marca}-${car.modelo}-${index}`}>
                <CarImage
                  uri={car.imagen}
                  height={95}
                  borderRadius={9}
                  accessibilityLabel={`${car.marca} ${car.modelo}`}
                />
                <Text style={styles.name}>
                  {car.marca} {car.modelo}
                </Text>
                <Text style={styles.price}>{priceOf(car)}</Text>
              </View>
            ))}
          </View>

          {getComparisonFields(cars, t).map(({ key, label }) => (
            <View style={styles.row} key={key}>
              <Text style={styles.rowLabel}>{label}</Text>
              {cars.map((car, index) => (
                <Text style={styles.rowValue} key={index}>
                  {key === "precio_estimado" ? priceOf(car) : displaySpec(car[key], t.noData)}
                </Text>
              ))}
            </View>
          ))}

          <View style={common.callout}>
            <Text style={common.calloutLabel}>{t.conclusion.toUpperCase()}</Text>
            <Text style={common.body}>{result.resumen}</Text>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", marginVertical: 16 },
  column: { width: "48%", alignItems: "center" },
  name: { color: colors.text, textAlign: "center", fontWeight: "800", marginTop: 9, fontSize: 11, lineHeight: 16 },
  price: { color: colors.accentText, fontWeight: "900", fontSize: 12, marginTop: 5 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingVertical: 13,
  },
  rowLabel: { color: colors.textMuted, width: "28%", fontSize: 10, fontWeight: "800" },
  rowValue: {
    color: colors.text,
    width: "36%",
    textAlign: "center",
    fontSize: 10,
    lineHeight: 15,
    fontWeight: "800",
  },
});
