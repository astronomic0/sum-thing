import { useEffect } from 'react';
import changelog from '../../CHANGELOG.md?raw';
import { notesFor } from '../lib/changelog';

// ⌘ in the Mac app; on the web, browsers keep ⌘/Ctrl + number for their own tabs.
const mod = window.desktop || /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl ';
const SHORTCUTS: [keys: string, does: string][] = [
  [window.desktop ? '⌘1 2 3' : /Mac/.test(navigator.platform) ? '⌥1 2 3' : 'Alt 1 2 3', 'Calculate, Convert, GPA'],
  ['Enter', 'Work it out (also =)'],
  ['sqrt', 'Type it for √'],
  ['nthroot', 'Type it for ˣ√: 3 ˣ√ 8 is 2'],
  ['^ % !', 'Power, percent, factorial'],
  ['sin cos', 'Also tan, asin, acos, atan, ln, log'],
  ['pi e', 'π and e'],
  ['ans', 'The last answer'],
  [`${mod}K`, 'Search history'],
  [`${mod}Z`, 'Undo (add Shift to redo)'],
  [`${mod}C`, 'Copy the result'],
  [`${mod},`, 'Style: themes, sounds, backup'],
  [`${mod}⇧L`, 'Next theme'],
  [`${mod}⇧E`, 'Next sound pack'],
  ['5 mi to km', 'On Convert: type it, then Enter'],
  [`${mod}/`, 'This panel'],
  ['Esc', 'Clear, or close a panel'],
];

export function HelpSheet({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, [onClose]);

  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label="Help">
        <div className="sheet-head">
          <h2>Shortcuts</h2>
          <button className="pill" autoFocus onClick={onClose}>
            Done
          </button>
        </div>
        <dl className="shortcuts">
          {SHORTCUTS.map(([keys, does]) => (
            <div key={keys}>
              <dt>
                <kbd>{keys}</kbd>
              </dt>
              <dd>{does}</dd>
            </div>
          ))}
        </dl>
        <h2>What’s new in {__APP_VERSION__}</h2>
        {notesFor(changelog, __APP_VERSION__).map((group) => (
          <section key={group.heading}>
            <h3>{group.heading}</h3>
            <ul className="news">
              {group.items.map((item) => (
                <li key={item.title + item.text}>
                  <strong>{item.title}</strong> {/* Every other piece sits between ** marks. */}
                  {item.text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
