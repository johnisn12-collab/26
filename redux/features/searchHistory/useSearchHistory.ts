import { useState, useEffect, useCallback } from 'react';

const HISTORY_KEY = 'job_search_history_v1';
const MAX_HISTORY_ITEMS = 10;

interface UseSearchHistoryReturn {
  history: string[];
  addToHistory: (query: string) => void;
  removeFromHistory: (item: string) => void;
  clearHistory: () => void;
}

/**
 * Hook centralizado para gestionar el historial de búsqueda
 * Usa localStorage para persistencia
 */
export function useSearchHistory(): UseSearchHistoryReturn {
  const [history, setHistory] = useState<string[]>([]);

  // Cargar historial inicial
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setHistory(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading search history:', error);
      setHistory([]);
    }
  }, []);

  // Persistir en localStorage cuando cambia
  const persistHistory = useCallback((items: string[]) => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving search history:', error);
    }
  }, []);

  // Agregar al historial
  const addToHistory = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setHistory((prev) => {
      // Mover al inicio si ya existe, o agregarlo nuevo
      const filtered = prev.filter((item) => item !== trimmed);
      const updated = [trimmed, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      persistHistory(updated);
      return updated;
    });
  }, [persistHistory]);

  // Eliminar item específico
  const removeFromHistory = useCallback((item: string) => {
    setHistory((prev) => {
      const updated = prev.filter((h) => h !== item);
      persistHistory(updated);
      return updated;
    });
  }, [persistHistory]);

  // Limpiar todo el historial
  const clearHistory = useCallback(() => {
    setHistory([]);
    persistHistory([]);
  }, [persistHistory]);

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
  };
}