import AsyncStorage from "@react-native-async-storage/async-storage";

import { STORAGE_KEYS } from "../config";
import type { HistoryItem, Preferences } from "../types";
import { normalizeHistoryItem, normalizePreferences } from "../utils/normalize";

async function readJson(key: string): Promise<unknown> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null; // Datos corruptos: se tratan como ausentes.
  }
}

export async function loadHistory(): Promise<HistoryItem[]> {
  const raw = await readJson(STORAGE_KEYS.history);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeHistoryItem).filter((item): item is HistoryItem => item !== null);
}

export function saveHistory(items: HistoryItem[]): Promise<void> {
  return AsyncStorage.setItem(STORAGE_KEYS.history, JSON.stringify(items));
}

export function clearHistory(): Promise<void> {
  return AsyncStorage.removeItem(STORAGE_KEYS.history);
}

export async function loadPreferences(): Promise<Preferences> {
  return normalizePreferences(await readJson(STORAGE_KEYS.preferences));
}

export function savePreferences(preferences: Preferences): Promise<void> {
  return AsyncStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
}
