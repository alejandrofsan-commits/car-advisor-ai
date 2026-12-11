import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { APP_NAME } from "../config";
import { CURRENCY_SYMBOLS } from "../constants";
import { usePreferences } from "../context/PreferencesContext";
import { colors } from "../theme";

interface Props {
  onOpenSettings: () => void;
}

export function AppHeader({ onOpenSettings }: Props) {
  const { country, t } = usePreferences();
  const symbol = CURRENCY_SYMBOLS[country.currency];
  const currencyLabel = symbol === country.currency ? country.currency : `${country.currency} (${symbol})`;

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>C</Text>
        </View>
        <View>
          <Text style={styles.logo}>{APP_NAME.toUpperCase()}</Text>
          <View style={styles.marketBadge}>
            <Text style={styles.marketBadgeText}>
              {country.flag}  {country.label.toUpperCase()}  ·  {currencyLabel}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.settingsButton}
        onPress={onOpenSettings}
        accessibilityRole="button"
        accessibilityLabel={t.settings}
      >
        <Text style={styles.settingsIcon}>⚙</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 19,
    paddingVertical: 14,
    backgroundColor: colors.chrome,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: { flexDirection: "row", alignItems: "center" },
  brandMark: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: colors.accentSurfaceStrong,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  brandMarkText: { color: colors.text, fontSize: 22, fontWeight: "900" },
  logo: { color: colors.text, fontSize: 16, fontWeight: "900", letterSpacing: 1.2 },
  marketBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.accentSurface,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 6,
  },
  marketBadgeText: { color: colors.accentTextSoft, fontSize: 10, letterSpacing: 0.55, fontWeight: "800" },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.accentSurface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingsIcon: { color: colors.accentTextSoft, fontSize: 19 },
});
