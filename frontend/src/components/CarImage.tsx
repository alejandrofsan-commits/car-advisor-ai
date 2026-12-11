import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { colors, common } from "../theme";

interface Props {
  uri: string | null;
  height: number;
  accessibilityLabel: string;
  borderRadius?: number;
  /** Texto bajo el icono cuando no hay imagen. */
  fallbackLabel?: string;
}

export function CarImage({ uri, height, accessibilityLabel, borderRadius = 0, fallbackLabel }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  const frame = { height, borderRadius };

  if (!uri || failed) {
    return (
      <View style={[styles.placeholder, frame]}>
        <Text style={styles.icon}>🚘</Text>
        {fallbackLabel ? <Text style={common.muted}>{fallbackLabel}</Text> : null}
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.image, frame]}
      resizeMode="cover"
      onError={() => setFailed(true)}
      accessibilityLabel={accessibilityLabel}
    />
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", backgroundColor: colors.surfaceMuted },
  placeholder: {
    width: "100%",
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { fontSize: 31, marginBottom: 7 },
});
