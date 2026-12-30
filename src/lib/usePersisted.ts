import { useEffect, useState } from 'react';

/** State that survives closing the app. `parse` must cope with anything, including null. */
export function usePersisted<T>(name: string, parse: (raw: unknown) => T) {
  const key = `sumthing.${name}`;
  const [value, setValue] = useState<T>(() => {
    try {
      return parse(JSON.parse(localStorage.getItem(key) ?? 'null'));
    } catch {
      return parse(null);
    }
  });
  useEffect(() => {
    // The menu bar calculator and the window share storage; take on what the other saved.
    const changed = (e: StorageEvent) => {
      if (e.key !== key || e.newValue === null) return;
      try {
        setValue(parse(JSON.parse(e.newValue)));
      } catch {
        // Unreadable: keep what we have.
      }
    };
    addEventListener('storage', changed);
    return () => removeEventListener('storage', changed);
  }, [key]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be blocked; the app still works for this session.
    }
  }, [key, value]);
  return [value, setValue] as const;
}
