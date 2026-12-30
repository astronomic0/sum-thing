import { useEffect, useState } from 'react';
import { copyText } from '../lib/copy';
import { sounds } from '../lib/sound';
import { plain, shown } from './format';
import { searchHistory, type Entry } from './history';
import type { Calc } from './useCalc';

export function HistorySheet({ calc, onClose }: { calc: Calc; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState<Entry | null>(null);
  const [sure, setSure] = useState(false);
  const found = searchHistory(calc.history, query);

  useEffect(() => {
    const down = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, [onClose]);

  const reuse = (entry: Entry) => {
    calc.reuse(entry);
    sounds.tap();
    onClose();
  };

  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label="History">
        <div className="sheet-head">
          <h2>History</h2>
          <button className="pill" onClick={onClose}>
            Done
          </button>
        </div>
        <input
          className="name"
          type="search"
          autoFocus
          placeholder="Search"
          aria-label="Search history"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !found[0]) return;
            // Or the calculator would take the same Enter as "=".
            e.preventDefault();
            e.stopPropagation();
            reuse(found[0]);
          }}
        />
        {found.length === 0 && <p className="sub">{calc.history.length ? 'Nothing matches.' : 'Sums you finish with = show up here.'}</p>}
        <ul className="history">
          {found.map((entry, i) => (
            <li key={`${entry.at}-${i}`}>
              <button className="entry" onClick={() => reuse(entry)}>
                <span>{entry.text}</span>
                <strong>= {shown(entry.value)}</strong>
              </button>
              <button
                className="text"
                aria-label={`Copy ${shown(entry.value)}`}
                onClick={() => {
                  copyText(plain(entry.value));
                  setCopied(entry);
                  sounds.tap();
                }}
              >
                {copied === entry ? 'Copied' : 'Copy'}
              </button>
            </li>
          ))}
        </ul>
        {calc.history.length > 0 && (
          <button
            className="text"
            onClick={() => {
              if (sure) calc.clearHistory();
              setSure(!sure);
            }}
          >
            {sure ? 'Click again to clear' : 'Clear history'}
          </button>
        )}
      </div>
    </div>
  );
}
