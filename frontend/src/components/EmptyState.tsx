import React from "react";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, common } from "../theme";

interface Props {
  title: string;
  message: string;
  icon?: string;
  /** Acción opcional, normalmente un botón. */
  children?: ReactNode;
}

export function EmptyState({ title, message, icon, children }: Props) {
  return (
    <View style={styles.container}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      <Text style={common.muted}>{message}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    padding: 23,
    borderRadius: 16,
    marginTop: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: { color: colors.accentText, fontSize: 27, marginBottom: 12 },
  title: { color: colors.text, fontSize: 20, fontWeight: "900", marginBottom: 9 },
});
