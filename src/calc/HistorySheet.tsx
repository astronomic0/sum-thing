import { useState } from 'react';
import { Confirm } from '../gpa/Confirm';
import { copyText } from '../lib/copy';
import { sounds } from '../lib/sound';
import { plain, shown } from './format';
import { searchHistory, type Entry } from './history';
import type { Calc } from './useCalc';
import { Sheet } from '../ui/Sheet';

export function HistorySheet({ calc, onClose }: { calc: Calc; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState<Entry | null>(null);
  const found = searchHistory(calc.history, query);

  const reuse = (entry: Entry) => {
    calc.reuse(entry);
    sounds.tap();
    onClose();
  };

  return (
    <Sheet name="History" onClose={onClose}>
        <div className="sheet-head">
          <h2>History</h2>
          <button className="pill" onClick={onClose}>
            Done
          </button>
        </div>
        <input
          className="name"
          type="search"
          data-autofocus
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
          <Confirm className="text" label="Clear history" sure="Click again to clear" onConfirm={calc.clearHistory}>
            Clear history
          </Confirm>
        )}
    </Sheet>
  );
}
