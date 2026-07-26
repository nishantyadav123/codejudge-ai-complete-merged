import { useEffect, useState } from 'react';

/**
 * Drop-in replacement for useState that persists to localStorage.
 * Reads lazily on mount and writes on every change; falls back to the
 * initial value if localStorage is unavailable or the stored value is
 * corrupted, so a bad value can never crash the editor.
 */
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable (e.g. private browsing) — fail silently,
      // the editor still works, it just won't persist across reloads.
    }
  }, [key, value]);

  return [value, setValue];
}
