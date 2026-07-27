import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'tayf:favorites';

export interface SavedPalette {
  /** Unique ID (timestamp-based) */
  id: string;
  /** Palette name (auto-generated or user-defined) */
  name: string;
  /** Base hex color */
  hex: string;
  /** Harmony scheme */
  scheme: string;
  /** All palette colors */
  colors: string[];
  /** When it was saved */
  savedAt: number;
}

/**
 * Hook to manage saved/favorite palettes in localStorage.
 * Provides CRUD operations and reactive state.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<SavedPalette[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedPalette[];
        setFavorites(parsed);
      }
    } catch {
      // Corrupt data — reset
      localStorage.removeItem(STORAGE_KEY);
    }
    setLoaded(true);
  }, []);

  // Persist on change (after initial load)
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // localStorage full or unavailable — silently fail
    }
  }, [favorites, loaded]);

  /** Save the current palette as a favorite */
  const save = useCallback((hex: string, scheme: string, colors: string[]) => {
    const existing = favorites.find(
      (f) => f.hex === hex && f.scheme === scheme
    );
    if (existing) {
      // Already saved — update timestamp
      setFavorites((prev) =>
        prev.map((f) =>
          f.id === existing.id ? { ...f, savedAt: Date.now() } : f
        )
      );
      return existing.id;
    }

    const palette: SavedPalette = {
      id: `pal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: `${hex} · ${scheme}`,
      hex,
      scheme,
      colors,
      savedAt: Date.now(),
    };
    setFavorites((prev) => [palette, ...prev]);
    return palette.id;
  }, [favorites]);

  /** Remove a saved palette by ID */
  const remove = useCallback((id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  }, []);

  /** Check if a palette is already saved (by hex + scheme) */
  const isSaved = useCallback(
    (hex: string, scheme: string) => {
      return favorites.some((f) => f.hex === hex && f.scheme === scheme);
    },
    [favorites]
  );

  /** Toggle save/unsave */
  const toggle = useCallback(
    (hex: string, scheme: string, colors: string[]) => {
      const existing = favorites.find(
        (f) => f.hex === hex && f.scheme === scheme
      );
      if (existing) {
        remove(existing.id);
        return false;
      }
      save(hex, scheme, colors);
      return true;
    },
    [favorites, save, remove]
  );

  /** Rename a saved palette */
  const rename = useCallback((id: string, newName: string) => {
    setFavorites((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, name: newName.trim() || f.name } : f
      )
    );
  }, []);

  /** Clear all saved palettes */
  const clearAll = useCallback(() => {
    setFavorites([]);
  }, []);

  return {
    favorites,
    loaded,
    save,
    remove,
    rename,
    isSaved,
    toggle,
    clearAll,
  };
}
