import { useEffect } from 'react';
import { isDark, resolveTheme, textOn, type Theme } from '../theme/themes';
import { ACCENTS, type Settings } from './settings';
import { useDark } from './useDark';

/** Puts the chosen colors on the page. */
export function useTheme(settings: Settings, themes: Theme[]): Theme {
  const systemDark = useDark();
  const theme = resolveTheme(settings.theme, themes, systemDark);
  const color = settings.accent >= 0 ? ACCENTS[settings.accent]!.color : theme.accent;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = isDark(theme.bg) ? 'dark' : 'light';
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--ink', theme.ink);
    root.style.setProperty('--control', theme.control);
    root.style.setProperty('--accent', color);
    root.style.setProperty('--on-accent', textOn(color));
  }, [theme, color]);

  return theme;
}
