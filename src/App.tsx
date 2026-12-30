import { useEffect, useState } from 'react';
import { CalculateView } from './calc/CalculateView';
import { HistorySheet } from './calc/HistorySheet';
import { useCalc } from './calc/useCalc';
import { ACCENTS, PACKS } from './lib/settings';
import { setSound, sounds } from './lib/sound';
import { ConvertView } from './convert/ConvertView';
import { GpaView } from './gpa/GpaView';
import type { Gpa } from './gpa/model';
import { StyleSheet } from './presets/StyleSheet';
import { useDark } from './lib/useDark';
import { usePersisted } from './lib/usePersisted';
import { useSettings } from './lib/useSettings';
import { BUILT_IN, isDark, parseThemes, resolveTheme, textOn } from './theme/themes';
import { HelpSheet } from './ui/HelpSheet';
import { useShortcuts } from './ui/useShortcuts';
import { UpdateButton } from './UpdateButton';

const MODES = ['Calculate', 'Convert', 'GPA'] as const;
type Mode = (typeof MODES)[number];

export function App() {
  const [settings, update] = useSettings();
  const calc = useCalc();
  const [themes, setThemes] = usePersisted('themes', parseThemes);
  const [styleOpen, setStyleOpen] = useState(false);
  const systemDark = useDark();
  const [mode, setMode] = useState<Mode>('Calculate');
  const [from, setFrom] = useState(1);
  const [trial, setTrial] = useState<Gpa | null>(null);
  const [help, setHelp] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const theme = resolveTheme(settings.theme, themes, systemDark);
  const color = settings.accent >= 0 ? ACCENTS[settings.accent]!.color : theme.accent;
  setSound(settings.sound, settings.pack);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = isDark(theme.bg) ? 'dark' : 'light';
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--ink', theme.ink);
    root.style.setProperty('--control', theme.control);
    root.style.setProperty('--accent', color);
    root.style.setProperty('--on-accent', textOn(color));
  }, [theme, color]);

  const goMode = (next: Mode) => {
    if (next === mode) return;
    setFrom(MODES.indexOf(next) > MODES.indexOf(mode) ? 1 : -1);
    setMode(next);
    sounds.tap();
  };
  const nextTheme = () =>
    update((s) => {
      const ids = ['system', ...BUILT_IN.map((t) => t.id), ...themes.map((t) => t.id)];
      return { theme: ids[(ids.indexOf(s.theme) + 1) % ids.length]!, accent: -1 };
    });
  // One button goes through the three packs and then off.
  const nextSound = () =>
    update((s) => {
      if (!s.sound) return { sound: true, pack: PACKS[0] };
      const next = PACKS[PACKS.indexOf(s.pack) + 1];
      return next ? { pack: next } : { sound: false };
    });
  const soundName = settings.sound ? settings.pack[0]!.toUpperCase() + settings.pack.slice(1) : 'Sound off';
  const themeName = [...BUILT_IN, ...themes].find((t) => t.id === settings.theme)?.name ?? 'Auto';

  const openHistory = () => {
    goMode('Calculate');
    setHistoryOpen(true);
  };

  useShortcuts({
    history: openHistory,
    style: () => setStyleOpen(true),
    screen1: () => goMode('Calculate'),
    screen2: () => goMode('Convert'),
    screen3: () => goMode('GPA'),
    help: () => setHelp(true),
    theme: nextTheme,
    sound: nextSound,
    ...(mode === 'Calculate' && { undo: calc.undo, redo: calc.redo }),
  });

  return (
    <div className="app">
      <header>
        <nav className="tabs" aria-label="Screen">
          {MODES.map((name) => (
            <button key={name} className="text" aria-current={name === mode ? 'page' : undefined} onClick={() => goMode(name)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <div key={mode} className="screen" style={{ '--from': from } as React.CSSProperties}>
        {mode === 'Calculate' ? (
          <CalculateView calc={calc} />
        ) : mode === 'Convert' ? (
          <ConvertView />
        ) : (
          <GpaView trial={trial} setTrial={setTrial} />
        )}
      </div>
      <footer>
        <span className="version">v{__APP_VERSION__}</span>
        <UpdateButton />
        <nav aria-label="Settings">
          {mode === 'Calculate' && (
            <>
              <button className="text" title="Show or hide the scientific keys" onClick={() => { calc.toggleScientific(); sounds.tap(); }}>
                {calc.scientific ? 'Basic' : 'Scientific'}
              </button>
              <button className="text" title="Earlier sums" onClick={() => { openHistory(); sounds.tap(); }}>
                History
              </button>
            </>
          )}
          <button className="text" title="Themes, accents, sounds, backup" onClick={() => { setStyleOpen(true); sounds.tap(); }}>
            Style
          </button>
          <button className="text quick" title="Next theme" onClick={() => { nextTheme(); sounds.tap(); }}>
            Theme: {themeName}
          </button>
          <button className="text quick" title="Change the click sounds" onClick={() => { nextSound(); sounds.tap(); }}>
            {soundName}
          </button>
          <button className="text" aria-label="Help" title="Help" onClick={() => setHelp(true)}>
            ?
          </button>
        </nav>
      </footer>
      {historyOpen && <HistorySheet calc={calc} onClose={() => setHistoryOpen(false)} />}
      {styleOpen && <StyleSheet settings={settings} update={update} theme={theme} themes={themes} setThemes={setThemes} onClose={() => setStyleOpen(false)} />}
      {help && <HelpSheet onClose={() => setHelp(false)} />}
    </div>
  );
}
