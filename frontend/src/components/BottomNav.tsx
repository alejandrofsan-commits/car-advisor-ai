import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { usePreferences } from "../context/PreferencesContext";
import { colors } from "../theme";
import type { TabKey } from "../types";

const TABS: readonly { key: TabKey; icon: string }[] = [
  { key: "search", icon: "⌕" },
  { key: "compare", icon: "⇄" },
  { key: "history", icon: "◷" },
  { key: "settings", icon: "⚙" },
];

interface Props {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export function BottomNav({ active, onChange }: Props) {
  const { t } = usePreferences();

  return (
    <View style={styles.container} accessibilityRole="tablist">
      {TABS.map(({ key, icon }) => {
        const isActive = key === active;
        return (
          <TouchableOpacity
            key={key}
            style={styles.item}
            onPress={() => onChange(key)}
            accessibilityRole="tab"
            accessibilityLabel={t[key]}
            accessibilityState={{ selected: isActive }}
          >
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Text style={[styles.icon, isActive && styles.active]}>{icon}</Text>
            </View>
            <Text style={[styles.label, isActive && styles.active]}>{t[key]}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: colors.chrome,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: { alignItems: "center", flex: 1 },
  iconWrap: { width: 39, height: 32, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  iconWrapActive: {
    backgroundColor: colors.accentSurfaceStrong,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  icon: { color: colors.textSubtle, fontSize: 20 },
  label: { color: colors.textSubtle, fontSize: 9, marginTop: 4, fontWeight: "800" },
  active: { color: colors.accentTextSoft, fontWeight: "900" },
});
