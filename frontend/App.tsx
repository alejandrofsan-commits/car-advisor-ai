import React, { useCallback, useState } from "react";
import { Alert, SafeAreaView, ScrollView, StatusBar, StyleSheet } from "react-native";

import { AppHeader } from "./src/components/AppHeader";
import { BottomNav } from "./src/components/BottomNav";
import { APP_NAME, MAX_COMPARED_CARS } from "./src/config";
import { PreferencesProvider, usePreferences } from "./src/context/PreferencesContext";
import { useSearchHistory } from "./src/hooks/useSearchHistory";
import type { Translations } from "./src/i18n";
import { CompareScreen } from "./src/screens/CompareScreen";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { SearchScreen } from "./src/screens/SearchScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { ApiError, fetchRecommendation } from "./src/services/api";
import { colors } from "./src/theme";
import type { HistoryItem, Recommendation, TabKey } from "./src/types";

function describeError(error: unknown, t: Translations): { title: string; message: string } {
  if (error instanceof ApiError) {
    if (error.kind === "timeout") return { title: t.connection, message: t.timeoutError };
    if (error.kind === "network") return { title: t.connection, message: t.networkError };
    return { title: t.error, message: error.detail ?? t.serverError };
  }
  return { title: t.error, message: t.serverError };
}

function AppShell() {
  const { country, language, t } = usePreferences();
  const history = useSearchHistory();

  const [tab, setTab] = useState<TabKey>("search");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Recommendation | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  // Una búsqueda recuperada del historial conserva la moneda con la que se hizo.
  const currency = result?.moneda ?? country.currency;

  const showResult = useCallback((next: Recommendation) => {
    setResult(next);
    setSelected(next.coches.slice(0, MAX_COMPARED_CARS).map((_, index) => index));
    setTab("search");
  }, []);

  const handleSearch = async () => {
    const gustos = query.trim();
    if (!gustos) {
      Alert.alert(APP_NAME, t.describe);
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const next = await fetchRecommendation({ gustos, pais: country.code, idioma: language.code });
      showResult(next);
      // Un fallo al guardar el historial no debe ocultar un resultado válido.
      history.add(gustos, next).catch((error) => console.warn("No se pudo guardar el historial", error));
    } catch (error) {
      const { title, message } = describeError(error, t);
      Alert.alert(title, message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCompare = useCallback((index: number) => {
    setSelected((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index].slice(-MAX_COMPARED_CARS)
    );
  }, []);

  const handleRestore = (item: HistoryItem) => {
    setQuery(item.query);
    showResult(item.resultado);
  };

  const handleClearHistory = () => {
    history.clear().catch(() => Alert.alert(t.error, t.saveError));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <AppHeader onOpenSettings={() => setTab("settings")} />

      <ScrollView
        style={styles.main}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {tab === "search" && (
          <SearchScreen
            query={query}
            loading={loading}
            result={result}
            currency={currency}
            selected={selected}
            onChangeQuery={setQuery}
            onSearch={handleSearch}
            onToggleCompare={handleToggleCompare}
            onOpenComparison={() => setTab("compare")}
          />
        )}
        {tab === "compare" && (
          <CompareScreen
            result={result}
            selected={selected}
            currency={currency}
            onGoToSearch={() => setTab("search")}
          />
        )}
        {tab === "history" && (
          <HistoryScreen items={history.items} onSelect={handleRestore} onClear={handleClearHistory} />
        )}
        {tab === "settings" && <SettingsScreen />}
      </ScrollView>

      <BottomNav active={tab} onChange={setTab} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AppShell />
    </PreferencesProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  main: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 40 },
});
