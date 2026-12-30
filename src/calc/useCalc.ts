import { useState } from 'react';
import { usePersisted } from '../lib/usePersisted';
import * as edit from './edit';
import { addEntry, parseHistory, withAns, type Entry } from './history';
import { evaluate, preview, round } from './math';
import { parseSaved } from './model';

/** The calculator's state, held above the screens so switching tabs keeps it. */
export function useCalc() {
  const [saved, setSaved] = usePersisted('calc', parseSaved);
  const [history, setHistory] = usePersisted('history', parseHistory);
  const [editor, setEditor] = useState(edit.EMPTY);
  const [afterEquals, setAfterEquals] = useState(false);
  /** The number on screen, kept while an expression is half typed. */
  const [held, setHeld] = useState(saved.ans);
  const [error, setError] = useState('');

  const { text } = editor.line;
  const live = text ? preview(text, saved) : null;
  const value = live?.ok ? live.value : text ? held : saved.ans;
  if (live?.ok && live.value !== held) setHeld(live.value);

  const change = (next: (e: edit.Editor) => edit.Editor) => {
    setError('');
    setAfterEquals(false);
    setEditor(next);
  };

  const equals = () => {
    if (!text) return;
    const result = evaluate(text, saved);
    if (!result.ok) return setError(result.error);
    setSaved({ ...saved, ans: result.value, last: text });
    setHistory((h) => addEntry(h, { text: withAns(text, saved.ans), value: result.value, degrees: saved.degrees, at: Date.now() }));
    setEditor((e) => ({ line: edit.EMPTY.line, past: [...e.past, e.line], future: [] }));
    setHeld(result.value);
    setAfterEquals(true);
    setError('');
  };

  return {
    line: editor.line,
    degrees: saved.degrees,
    scientific: saved.scientific,
    toggleDegrees: () => setSaved((s) => ({ ...s, degrees: !s.degrees })),
    toggleScientific: () => setSaved((s) => ({ ...s, scientific: !s.scientific })),
    history,
    clearHistory: () => setHistory([]),
    /** Puts an old sum back on the line, in the angle unit it was worked out in. */
    reuse: (entry: Entry) => {
      setSaved((s) => ({ ...s, degrees: entry.degrees }));
      change((e) => edit.typed(e, entry.text, entry.text.length, false));
    },
    value,
    memory: saved.memory,
    last: saved.last,
    error: error || (live && !live.ok ? live.error : ''),
    typed: (next: string, caret: number) => change((e) => edit.typed(e, next, caret, afterEquals)),
    insert: (piece: string, start: number, end: number) => change((e) => edit.insert(e, piece, start, end, afterEquals)),
    erase: (start: number, end: number) => change((e) => edit.erase(e, start, end)),
    clear: () => {
      // Clearing an already empty line also resets the number on screen.
      if (!text) setSaved({ ...saved, ans: 0, last: '' });
      setHeld(0);
      change((e) => edit.typed(e, '', 0, false));
    },
    undo: () => change(edit.undo),
    redo: () => change(edit.redo),
    equals,
    memoryClear: () => setSaved({ ...saved, memory: 0 }),
    memoryAdd: (sign: 1 | -1) => {
      const result = text ? evaluate(text, saved) : null;
      if (result && !result.ok) return setError(result.error);
      const next = round(saved.memory + sign * (result ? result.value : saved.ans));
      if (Number.isFinite(next)) setSaved({ ...saved, memory: next });
    },
  };
}

export type Calc = ReturnType<typeof useCalc>;
