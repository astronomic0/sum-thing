import { useEffect, useState } from 'react';
import { Confirm } from './Confirm';
import { DEFAULT_BOOSTS, DEFAULT_SCALE, LEVELS, type Gpa, type Grade } from './model';

/** A number box that can be emptied while typing; only a number in range is saved. */
function Amount({ label, value, max, save }: { label: string; value: number; max: number; save: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      className="field"
      aria-label={label}
      inputMode="decimal"
      maxLength={6}
      value={text ?? String(value)}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value.trim() && n >= 0 && n <= max) save(n);
      }}
      onBlur={() => setText(null)}
    />
  );
}

export function ScaleSheet({ gpa, setGpa, onClose }: { gpa: Gpa; setGpa: (next: (g: Gpa) => Gpa) => void; onClose: () => void }) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, [onClose]);

  const edit = (at: number, change: Partial<Grade>) => setGpa((g) => ({ ...g, scale: g.scale.map((row, i) => (i === at ? { ...row, ...change } : row)) }));

  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label="Grade scale">
        <div className="sheet-head">
          <h2>Grade scale</h2>
          <button className="pill" autoFocus onClick={onClose}>
            Done
          </button>
        </div>
        <div className="scale head" aria-hidden="true">
          <span>Letter</span>
          <span>Points</span>
          <span>From %</span>
        </div>
        {gpa.scale.map((row, i) => (
          // Keyed by the number of rows too, so removing one doesn't leave half-typed text behind.
          <div className="scale" key={`${gpa.scale.length}-${i}`}>
            <input className="field" aria-label={`Letter ${i + 1}`} maxLength={3} value={row.letter} onChange={(e) => e.target.value.trim() && edit(i, { letter: e.target.value })} />
            <Amount label={`Points for ${row.letter}`} value={row.points} max={10} save={(points) => edit(i, { points })} />
            <Amount label={`Lowest percentage for ${row.letter}`} value={row.from} max={200} save={(from) => edit(i, { from })} />
            <button className="drop" aria-label={`Remove ${row.letter}`} disabled={gpa.scale.length === 1} onClick={() => setGpa((g) => ({ ...g, scale: g.scale.filter((_, at) => at !== i) }))}>
              ×
            </button>
          </div>
        ))}
        <button className="text" disabled={gpa.scale.length >= 20} onClick={() => setGpa((g) => ({ ...g, scale: [...g.scale, { letter: '?', points: 0, from: 0 }] }))}>
          + Grade
        </button>
        <h3>Extra points (not on D or F)</h3>
        {LEVELS.map((level) => (
          <label className="boost" key={level}>
            {level}
            <Amount label={`Extra points for ${level}`} value={gpa.boosts[level]} max={5} save={(n) => setGpa((g) => ({ ...g, boosts: { ...g.boosts, [level]: n } }))} />
          </label>
        ))}
        <Confirm className="text" label="Reset to the standard scale" sure="Click again to reset" onConfirm={() => setGpa((g) => ({ ...g, scale: DEFAULT_SCALE, boosts: DEFAULT_BOOSTS }))}>
          Reset
        </Confirm>
      </div>
    </div>
  );
}
