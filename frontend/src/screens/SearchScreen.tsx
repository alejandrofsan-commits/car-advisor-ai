import React from "react";
import {
  ActivityIndicator, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";

import { CarCard } from "../components/CarCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { MAX_QUERY_LENGTH, QUICK_IDEA_BUDGET } from "../config";
import { usePreferences } from "../context/PreferencesContext";
import { interpolate } from "../i18n";
import { colors, common } from "../theme";
import type { Recommendation } from "../types";
import { formatPrice } from "../utils/price";

const HERO_IMAGE = require("../../assets/car-comparison-hero.jpg");

interface Props {
  query: string;
  loading: boolean;
  result: Recommendation | null;
  currency: string;
  selected: readonly number[];
  onChangeQuery: (value: string) => void;
  onSearch: () => void;
  onToggleCompare: (index: number) => void;
  onOpenComparison: () => void;
}

export function SearchScreen({
  query, loading, result, currency, selected,
  onChangeQuery, onSearch, onToggleCompare, onOpenComparison,
}: Props) {
  const { t, country, language } = usePreferences();

  const budget =
    formatPrice(QUICK_IDEA_BUDGET, { currency: country.currency, locale: language.locale }) ??
    String(QUICK_IDEA_BUDGET);
  const ideas = [interpolate(t.ideaHybridSuv, { budget }), t.ideaElectric, t.ideaFamily];

  return (
    <>
      <View style={styles.hero}>
        <Image source={HERO_IMAGE} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>VS</Text>
        </View>
      </View>

      <View style={styles.heading}>
        <View style={styles.headingText}>
          <Text style={common.kicker}>{t.searchKicker}</Text>
          <Text style={common.sectionTitle}>{t.question}</Text>
        </View>
        <View style={styles.headingIcon}>
          <Text style={styles.headingIconText}>⌕</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Text style={common.muted}>{t.hint}</Text>
        <TextInput
          style={styles.input}
          multiline
          value={query}
          onChangeText={onChangeQuery}
          placeholder={t.placeholder}
          placeholderTextColor={colors.textSubtle}
          maxLength={MAX_QUERY_LENGTH}
          editable={!loading}
          accessibilityLabel={t.question}
        />
        <PrimaryButton label={t.find} onPress={onSearch} loading={loading} />
        <Text style={styles.marketNote}>✦  {t.marketNote}</Text>
      </View>

      {!result && !loading && (
        <View style={styles.ideas}>
          <Text style={styles.ideasTitle}>{t.inspiration}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ideasRow}>
            {ideas.map((idea) => (
              <TouchableOpacity
                key={idea}
                style={styles.ideaChip}
                onPress={() => onChangeQuery(idea)}
                accessibilityRole="button"
              >
                <Text style={styles.ideaChipText}>{idea}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {loading && (
        <View style={styles.loadingPanel}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={styles.loadingText}>{t.analyzing}</Text>
          <Text style={common.muted}>{t.loadingHint}</Text>
        </View>
      )}

      {result && (
        <>
          <View style={styles.resultsHeader}>
            <View style={styles.headingText}>
              <Text style={common.kicker}>{t.resultsKicker}</Text>
              <Text style={common.sectionTitle}>{t.selection}</Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {result.coches.length} {t.carsLabel}
              </Text>
            </View>
          </View>

          <View style={styles.summary}>
            <Text style={common.body}>{result.resumen}</Text>
            <Text style={common.muted}>{t.selectTwo}</Text>
          </View>

          {result.coches.map((car, index) => (
            <CarCard
              key={`${car.marca}-${car.modelo}-${index}`}
              car={car}
              index={index}
              currency={currency}
              selected={selected.includes(index)}
              onToggleCompare={onToggleCompare}
            />
          ))}

          <PrimaryButton label={t.compareCars} onPress={onOpenComparison} />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 158,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 23,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroImage: { width: "100%", height: "100%" },
  heroBadge: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: 38,
    height: 38,
    marginLeft: -19,
    marginTop: -19,
    borderRadius: 19,
    backgroundColor: colors.overlay,
    borderWidth: 1,
    borderColor: colors.accentTextSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  heroBadgeText: { color: colors.text, fontSize: 12, fontWeight: "900", letterSpacing: 0.5 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 13 },
  headingText: { flex: 1, paddingRight: 10 },
  headingIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: colors.accentSurface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  headingIconText: { color: colors.accentTextSoft, fontSize: 25 },
  searchBox: {
    backgroundColor: colors.surface,
    padding: 17,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    backgroundColor: colors.surfaceInset,
    color: colors.text,
    padding: 15,
    borderRadius: 12,
    minHeight: 118,
    textAlignVertical: "top",
    marginTop: 15,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 14,
    lineHeight: 21,
  },
  marketNote: { color: colors.textSubtle, fontSize: 10, textAlign: "center", marginTop: 13 },
  ideas: { marginTop: 25 },
  ideasTitle: { color: colors.textSubtle, fontSize: 9, letterSpacing: 1.6, fontWeight: "900", marginBottom: 12 },
  ideasRow: { gap: 8, paddingRight: 8 },
  ideaChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 20,
  },
  ideaChipText: { color: colors.textSecondary, fontSize: 11, fontWeight: "700" },
  loadingPanel: {
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: 23,
    borderRadius: 17,
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingText: { color: colors.accentText, textAlign: "center", marginTop: 13, marginBottom: 5, fontWeight: "800" },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 26,
    marginBottom: 5,
  },
  countBadge: {
    backgroundColor: colors.accentSurface,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  countBadgeText: { color: colors.accentTextSoft, fontSize: 10, fontWeight: "900" },
  summary: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 13,
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.accentText,
  },
});
