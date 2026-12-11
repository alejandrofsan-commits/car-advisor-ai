import { StyleSheet } from "react-native";

export const colors = {
  background: "#080D15",
  chrome: "#0D1521",
  surface: "#111B29",
  surfaceInset: "#0B1420",
  surfaceMuted: "#172333",
  accentSurface: "#172A40",
  accentSurfaceStrong: "#1A3049",
  border: "#29394D",
  borderAccent: "#2C4663",
  accent: "#397CD4",
  accentText: "#8DBBFA",
  accentTextSoft: "#A9CCF5",
  text: "#F0F4F9",
  textSecondary: "#D0DAE6",
  textMuted: "#9AA9BC",
  textSubtle: "#8393A8",
  positive: "#65C5A3",
  warning: "#D5A45D",
  danger: "#F08D8D",
  white: "#FFFFFF",
  overlay: "rgba(8,16,27,0.9)",
} as const;

/** Estilos compartidos entre pantallas. */
export const common = StyleSheet.create({
  kicker: { color: colors.accentText, fontSize: 9, letterSpacing: 1.8, fontWeight: "900", marginBottom: 7 },
  pageTitle: { color: colors.text, fontSize: 29, fontWeight: "900", letterSpacing: -0.6, marginBottom: 5 },
  subtitle: { color: colors.textMuted, fontSize: 13, lineHeight: 21, marginTop: 8, marginBottom: 17 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "800", marginVertical: 5 },
  muted: { color: colors.textMuted, fontSize: 12, lineHeight: 19 },
  body: { color: colors.textSecondary, fontSize: 13, lineHeight: 21 },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 17,
    padding: 16,
    marginTop: 17,
    borderWidth: 1,
    borderColor: colors.border,
  },
  callout: {
    backgroundColor: colors.accentSurface,
    borderRadius: 11,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  calloutLabel: { color: colors.accentText, fontSize: 9, fontWeight: "900", letterSpacing: 1.4, marginBottom: 8 },
});
