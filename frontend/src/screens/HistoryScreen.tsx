import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { EmptyState } from "../components/EmptyState";
import { usePreferences } from "../context/PreferencesContext";
import { colors, common } from "../theme";
import type { HistoryItem } from "../types";

interface Props {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

function formatDateTime(iso: string, locale: string): string {
  const date = new Date(iso);
  try {
    return date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return date.toLocaleString();
  }
}

export function HistoryScreen({ items, onSelect, onClear }: Props) {
  const { t, language } = usePreferences();

  const confirmClear = () =>
    Alert.alert(t.deleteTitle, t.deleteConfirm, [
      { text: t.cancel, style: "cancel" },
      { text: t.remove, style: "destructive", onPress: onClear },
    ]);

  return (
    <>
      <Text style={common.kicker}>{t.historyKicker}</Text>
      <Text style={common.pageTitle}>{t.history}</Text>

      {!items.length ? (
        <EmptyState title={t.emptyHistory} message={t.historyHint} />
      ) : (
        <>
          <View style={styles.header}>
            <Text style={common.sectionTitle}>
              {t.searches} ({items.length})
            </Text>
            <TouchableOpacity onPress={confirmClear} accessibilityRole="button">
              <Text style={styles.clear}>{t.delete}</Text>
            </TouchableOpacity>
          </View>

          {items.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() => onSelect(item)}
              accessibilityRole="button"
            >
              <Text style={styles.date}>{formatDateTime(item.createdAt, language.locale)}</Text>
              <Text style={styles.query}>{item.query}</Text>
              <Text style={styles.cars}>
                {item.resultado.coches.map((car) => `${car.marca} ${car.modelo}`).join(" · ")}
              </Text>
              <Text style={styles.link}>{t.view}</Text>
            </TouchableOpacity>
          ))}
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  clear: { color: colors.danger, fontWeight: "900", fontSize: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 13,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  date: { color: colors.accentText, fontSize: 10, fontWeight: "900" },
  query: { color: colors.text, fontSize: 14, fontWeight: "800", marginVertical: 9, lineHeight: 20 },
  cars: { color: colors.textMuted, fontSize: 11, lineHeight: 17 },
  link: { color: colors.accentText, marginTop: 12, fontWeight: "900", fontSize: 11 },
});
