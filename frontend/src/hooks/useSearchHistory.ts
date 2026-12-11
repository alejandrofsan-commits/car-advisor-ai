import { useCallback, useEffect, useRef, useState } from "react";

import { MAX_HISTORY_ITEMS } from "../config";
import { clearHistory, loadHistory, saveHistory } from "../services/storage";
import type { HistoryItem, Recommendation } from "../types";

export function useSearchHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  // La ref evita trabajar con una lista obsoleta cuando `add` se ejecuta
  // tras una petición larga (p. ej. si el usuario borró el historial mientras tanto).
  const latest = useRef<HistoryItem[]>([]);

  const replace = useCallback((next: HistoryItem[]) => {
    latest.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    let mounted = true;
    loadHistory()
      .then((saved) => {
        if (mounted) replace(saved);
      })
      .catch((error) => console.warn("No se pudo cargar el historial", error));
    return () => {
      mounted = false;
    };
  }, [replace]);

  const add = useCallback(
    async (query: string, resultado: Recommendation) => {
      const now = new Date();
      const item: HistoryItem = {
        id: String(now.getTime()),
        createdAt: now.toISOString(),
        query,
        resultado,
      };
      const next = [item, ...latest.current].slice(0, MAX_HISTORY_ITEMS);
      replace(next);
      await saveHistory(next);
    },
    [replace]
  );

  const clear = useCallback(async () => {
    replace([]);
    await clearHistory();
  }, [replace]);

  return { items, add, clear };
}
