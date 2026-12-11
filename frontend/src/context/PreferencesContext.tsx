import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Alert } from "react-native";

import { COUNTRIES, DEFAULT_COUNTRY, DEFAULT_LANGUAGE, LANGUAGES } from "../constants";
import { translations } from "../i18n";
import type { Translations } from "../i18n";
import { loadPreferences, savePreferences } from "../services/storage";
import type { Country, CountryCode, Language, LanguageCode, Preferences } from "../types";

interface PreferencesContextValue {
  country: Country;
  language: Language;
  t: Translations;
  setCountry: (code: CountryCode) => void;
  setLanguage: (code: LanguageCode) => void;
}

const DEFAULT_PREFERENCES: Preferences = {
  pais: DEFAULT_COUNTRY.code,
  idioma: DEFAULT_LANGUAGE.code,
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    let mounted = true;
    loadPreferences()
      .then((saved) => {
        if (mounted) setPreferences(saved);
      })
      .catch((error) => console.warn("No se pudieron cargar las preferencias", error));
    return () => {
      mounted = false;
    };
  }, []);

  const update = useCallback(
    async (patch: Partial<Preferences>) => {
      const next = { ...preferences, ...patch };
      setPreferences(next);
      try {
        await savePreferences(next);
      } catch {
        const t = translations[next.idioma];
        Alert.alert(t.error, t.saveError);
      }
    },
    [preferences]
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      country: COUNTRIES.find((item) => item.code === preferences.pais) ?? DEFAULT_COUNTRY,
      language: LANGUAGES.find((item) => item.code === preferences.idioma) ?? DEFAULT_LANGUAGE,
      t: translations[preferences.idioma],
      setCountry: (pais) => void update({ pais }),
      setLanguage: (idioma) => void update({ idioma }),
    }),
    [preferences, update]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences debe usarse dentro de <PreferencesProvider>.");
  return context;
}
