import { useEffect, useState } from 'react';
import { useDark } from './lib/useDark';
import { resolveTheme, textOn } from './theme/themes';
import { HelpSheet } from './ui/HelpSheet';
import { useShortcuts } from './ui/useShortcuts';
import { UpdateButton } from './UpdateButton';

const MODES = ['Calculate', 'Convert', 'GPA'] as const;
type Mode = (typeof MODES)[number];

export function App() {
  const systemDark = useDark();
  const [mode, setMode] = useState<Mode>('Calculate');
  const [from, setFrom] = useState(1);
  const [help, setHelp] = useState(false);
  const theme = resolveTheme('system', [], systemDark);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = systemDark ? 'dark' : 'light';
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--ink', theme.ink);
    root.style.setProperty('--control', theme.control);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--on-accent', textOn(theme.accent));
  }, [theme, systemDark]);

  const goMode = (next: Mode) => {
    if (next === mode) return;
    setFrom(MODES.indexOf(next) > MODES.indexOf(mode) ? 1 : -1);
    setMode(next);
  };

  useShortcuts({
    screen1: () => goMode('Calculate'),
    screen2: () => goMode('Convert'),
    screen3: () => goMode('GPA'),
    help: () => setHelp(true),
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
        <main>
          <div>
            <h1 className="hero">{mode}</h1>
            <p className="sub">Coming soon.</p>
          </div>
        </main>
      </div>
      <footer>
        <span className="version">v{__APP_VERSION__}</span>
        <UpdateButton />
        <nav aria-label="Help">
          <button className="text" aria-label="Help" title="Help" onClick={() => setHelp(true)}>
            ?
          </button>
        </nav>
      </footer>
      {help && <HelpSheet onClose={() => setHelp(false)} />}
    </div>
  );
}
