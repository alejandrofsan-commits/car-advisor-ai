import React from "react";
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { usePreferences } from "../context/PreferencesContext";
import { colors, common } from "../theme";
import type { Car } from "../types";
import { formatPrice } from "../utils/price";
import { displaySpec, getCarSpecs } from "../utils/specs";
import { CarImage } from "./CarImage";

interface Props {
  car: Car;
  index: number;
  currency: string;
  selected: boolean;
  onToggleCompare: (index: number) => void;
}

interface BulletListProps {
  title: string;
  items: string[];
  mark: string;
  markColor: string;
}

function BulletList({ title, items, mark, markColor }: BulletListProps) {
  if (!items.length) return null;
  return (
    <>
      <Text style={common.sectionTitle}>{title}</Text>
      {items.map((item, index) => (
        <View style={styles.bulletRow} key={`${index}-${item}`}>
          <Text style={[styles.bulletMark, { color: markColor }]}>{mark}</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </>
  );
}

export function CarCard({ car, index, currency, selected, onToggleCompare }: Props) {
  const { t, language } = usePreferences();
  const name = `${car.marca} ${car.modelo}`.trim();
  const price = formatPrice(car.precio_estimado, { currency, locale: language.locale }) ?? t.noPrice;

  const openSource = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t.error, t.linkError);
    }
  };

  return (
    <View style={styles.card}>
      <View>
        <CarImage uri={car.imagen} height={218} accessibilityLabel={name} fallbackLabel={t.noImage} />
        <View style={styles.tag}>
          <Text style={styles.tagText}>{car.tipo_motor || t.vehicle}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.heading}>
          <View style={styles.headingText}>
            <Text style={styles.brand}>{car.marca.toUpperCase()}</Text>
            <Text style={styles.model}>{car.modelo}</Text>
          </View>
          <View style={styles.rank}>
            <Text style={styles.rankText}>{String(index + 1).padStart(2, "0")}</Text>
          </View>
        </View>

        <Text style={styles.price}>{price}</Text>

        <View style={styles.specGrid}>
          {getCarSpecs(car, t).map(({ label, value }) => (
            <View style={styles.spec} key={label}>
              <Text style={styles.specLabel}>{label.toUpperCase()}</Text>
              <Text style={styles.specValue}>{displaySpec(value, t.noData)}</Text>
            </View>
          ))}
        </View>

        <BulletList title={t.advantages} items={car.ventajas} mark="＋" markColor={colors.positive} />
        <BulletList title={t.disadvantages} items={car.inconvenientes} mark="–" markColor={colors.warning} />

        <View style={common.callout}>
          <Text style={common.calloutLabel}>{t.verdict.toUpperCase()}</Text>
          <Text style={common.body}>{car.motivo_recomendacion || "—"}</Text>
        </View>

        <Text style={common.sectionTitle}>{t.sources}</Text>
        {car.fuentes_tecnicas.length ? (
          <View style={styles.sources}>
            {car.fuentes_tecnicas.map((url, sourceIndex) => (
              <TouchableOpacity
                key={url}
                style={styles.sourceChip}
                onPress={() => openSource(url)}
                accessibilityRole="link"
              >
                <Text style={styles.sourceText}>
                  {t.sourceLabel} {sourceIndex + 1} ↗
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <Text style={common.muted}>{t.noSources}</Text>
        )}

        <TouchableOpacity
          style={[styles.compareButton, selected && styles.compareButtonActive]}
          onPress={() => onToggleCompare(index)}
          accessibilityRole="button"
          accessibilityState={{ selected }}
        >
          <Text style={[styles.compareButtonText, selected && styles.compareButtonTextActive]}>
            {selected ? t.selected : t.add}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    overflow: "hidden",
    marginTop: 17,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tag: {
    position: "absolute",
    top: 13,
    left: 13,
    backgroundColor: colors.overlay,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 7,
  },
  tagText: { color: colors.text, fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  content: { padding: 17 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  headingText: { flex: 1, paddingRight: 10 },
  brand: { color: colors.accentText, fontSize: 9, letterSpacing: 1.6, fontWeight: "900", marginBottom: 5 },
  model: { color: colors.text, fontSize: 21, lineHeight: 27, fontWeight: "900", letterSpacing: -0.3 },
  rank: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: colors.accentSurface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  rankText: { color: colors.accentTextSoft, fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  price: { color: colors.accentText, fontSize: 21, fontWeight: "900", marginTop: 11, marginBottom: 16 },
  specGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  spec: {
    backgroundColor: colors.surfaceInset,
    width: "48%",
    minHeight: 69,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  specLabel: { color: colors.textSubtle, fontSize: 9, letterSpacing: 0.7, fontWeight: "900" },
  specValue: { color: colors.text, fontWeight: "800", marginTop: 7, fontSize: 13 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", marginVertical: 3 },
  bulletMark: { fontSize: 16, width: 22, fontWeight: "900" },
  bulletText: { color: colors.textSecondary, flex: 1, fontSize: 12, lineHeight: 19 },
  sources: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  sourceChip: {
    backgroundColor: colors.accentSurface,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  sourceText: { color: colors.accentTextSoft, fontSize: 10, fontWeight: "800" },
  compareButton: {
    borderWidth: 1,
    borderColor: colors.accent,
    padding: 13,
    borderRadius: 10,
    marginTop: 17,
    backgroundColor: colors.accentSurface,
  },
  compareButtonActive: { backgroundColor: colors.accent },
  compareButtonText: { color: colors.accentTextSoft, textAlign: "center", fontWeight: "900", fontSize: 12 },
  compareButtonTextActive: { color: colors.white },
});
