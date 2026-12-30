import { useEffect, useRef } from 'react';
import { shortcutName } from './shortcutName';

/** App shortcuts all use a modifier, so plain typing is left for the calculator. */
export function useShortcuts(keys: Record<string, () => void>) {
  const latest = useRef(keys);
  latest.current = keys;
  // Attached once: re-attaching on every redraw can lose a key pressed at that moment.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // Nothing else reacts while a panel is on screen.
      if (e.repeat || document.querySelector('.scrim')) return;
      const name = shortcutName(e, Boolean(window.desktop));
      const action = name ? latest.current[name] : undefined;
      if (!action) return;
      e.preventDefault();
      action();
    };
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, []);
}
