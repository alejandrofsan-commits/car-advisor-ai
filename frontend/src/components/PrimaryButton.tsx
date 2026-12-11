import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from "react-native";

import { colors } from "../theme";

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
}

export function PrimaryButton({ label, onPress, loading = false }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, loading && styles.disabled]}
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: loading, busy: loading }}
    >
      {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.label}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    minHeight: 51,
  },
  disabled: { opacity: 0.55 },
  label: { color: colors.white, fontWeight: "900", fontSize: 12, letterSpacing: 1 },
});
