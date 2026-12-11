import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { COUNTRIES, LANGUAGES } from "../constants";
import { usePreferences } from "../context/PreferencesContext";
import { colors, common } from "../theme";

interface OptionRowProps {
  label: string;
  detail?: string;
  active: boolean;
  onPress: () => void;
}

function OptionRow({ label, detail = "", active, onPress }: OptionRowProps) {
  return (
    <TouchableOpacity
      style={[styles.option, active && styles.optionActive]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
    >
      <Text style={styles.optionLabel}>{label}</Text>
      <Text style={styles.optionDetail}>{active ? "✓" : detail}</Text>
    </TouchableOpacity>
  );
}

export function SettingsScreen() {
  const { country, language, t, setCountry, setLanguage } = usePreferences();

  return (
    <>
      <Text style={common.kicker}>{t.settingsKicker}</Text>
      <Text style={common.pageTitle}>{t.settings}</Text>
      <Text style={common.subtitle}>{t.settingsHint}</Text>

      <View style={common.panel}>
        <Text style={common.sectionTitle}>{t.country}</Text>
        {COUNTRIES.map((item) => (
          <OptionRow
            key={item.code}
            label={`${item.flag}  ${item.label}`}
            detail={item.currency}
            active={item.code === country.code}
            onPress={() => setCountry(item.code)}
          />
        ))}

        <Text style={[common.sectionTitle, styles.groupTitle]}>{t.language}</Text>
        {LANGUAGES.map((item) => (
          <OptionRow
            key={item.code}
            label={item.label}
            active={item.code === language.code}
            onPress={() => setLanguage(item.code)}
          />
        ))}

        <Text style={styles.currencyNote}>
          {t.currency}: {country.currency}
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  groupTitle: { marginTop: 18 },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionActive: { backgroundColor: colors.accentSurfaceStrong, borderRadius: 9 },
  optionLabel: { color: colors.text, fontSize: 13, fontWeight: "700" },
  optionDetail: { color: colors.accentText, fontWeight: "900" },
  currencyNote: { color: colors.accentText, marginTop: 16, fontWeight: "900", fontSize: 12 },
});
