import { useEffect, useLayoutEffect, useRef } from 'react';
import { copyText } from '../lib/copy';
import { Digits } from '../ui/Digits';
import { shown, plain } from './format';
import { Keypad, type Key } from './Keypad';
import type { Calc } from './useCalc';

/** Typed characters and the on-screen key each one presses. */
const TYPED: Record<string, string> = {
  '+': 'Plus', '-': 'Minus', '*': 'Multiply', '/': 'Divide', '^': 'Power', '%': 'Percent', '.': 'Decimal point',
  '(': 'Open bracket', ')': 'Close bracket', Enter: 'Equals', '=': 'Equals', Backspace: 'Delete', Escape: 'Clear',
};

export function CalculateView({ calc }: { calc: Calc }) {
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(calc);
  latest.current = calc;
  const result = shown(calc.value);

  useLayoutEffect(() => {
    const box = input.current!;
    box.setSelectionRange(calc.line.caret, calc.line.caret);
    // Keeps the end of a long expression in view.
    if (calc.line.caret === calc.line.text.length) box.scrollLeft = box.scrollWidth;
  }, [calc.line]);

  useEffect(() => {
    const box = input.current!;
    // Not on touch screens, where it would open the phone's keyboard.
    if (matchMedia('(pointer: fine)').matches) box.focus();

    // Typing anywhere goes to the calculator.
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.scrim')) return;
      const onButton = (e.target as HTMLElement).tagName === 'BUTTON';
      if (e.key === 'Enter' || e.key === '=') {
        if (e.key === 'Enter' && onButton) return;
        e.preventDefault();
        latest.current.equals();
      } else if (e.key === 'Escape') latest.current.clear();
      // Focusing during keydown sends the character on to the box.
      else if (e.key === 'Backspace' || /^[0-9a-z.,+\-*/^%()!]$/i.test(e.key)) box.focus();
    };
    // ⌘C with nothing selected copies the result.
    const copy = (e: ClipboardEvent) => {
      if (document.querySelector('.scrim') || box.selectionStart !== box.selectionEnd || String(getSelection())) return;
      e.clipboardData?.setData('text/plain', plain(latest.current.value));
      e.preventDefault();
    };
    // Undo and redo from the Edit menu use the calculator's own history.
    const history = (e: InputEvent) => {
      if (e.inputType !== 'historyUndo' && e.inputType !== 'historyRedo') return;
      e.preventDefault();
      latest.current[e.inputType === 'historyUndo' ? 'undo' : 'redo']();
    };
    // Typing presses the matching key on screen.
    const lift = () => document.querySelectorAll('.key.down').forEach((key) => key.classList.remove('down'));
    const press = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.scrim')) return;
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'BUTTON') return;
      const label = /^[0-9]$/.test(e.key) ? e.key : TYPED[e.key];
      if (label) document.querySelector(`.key[aria-label="${label}"]`)?.classList.add('down');
    };
    addEventListener('keydown', press);
    addEventListener('keyup', lift);
    addEventListener('blur', lift);
    addEventListener('keydown', down);
    document.addEventListener('copy', copy);
    box.addEventListener('beforeinput', history);
    return () => {
      removeEventListener('keydown', down);
      removeEventListener('keydown', press);
      removeEventListener('keyup', lift);
      removeEventListener('blur', lift);
      document.removeEventListener('copy', copy);
      box.removeEventListener('beforeinput', history);
    };
  }, []);

  const selection = (): [number, number] => {
    const box = input.current!;
    return [box.selectionStart ?? 0, box.selectionEnd ?? 0];
  };
  const put = (piece: string, face = piece, label = face, kind?: Key['kind']): Key => ({
    face,
    label,
    kind,
    press: () => calc.insert(piece, ...selection()),
  });
  const tool = (face: string, label: string, press: () => void): Key => ({ face, label, press, kind: 'tool' });

  const fn = (name: string, face: string, label: string): Key => put(`${name}(`, face, label, 'tool');
  const scientific: Key[] = [
    fn('sin', 'sin', 'Sine'), fn('cos', 'cos', 'Cosine'), fn('tan', 'tan', 'Tangent'),
    fn('ln', 'ln', 'Natural log'), fn('log', 'log', 'Log base 10'), put('!', 'n!', 'Factorial', 'tool'),
    fn('asin', 'sin⁻¹', 'Inverse sine'), fn('acos', 'cos⁻¹', 'Inverse cosine'), fn('atan', 'tan⁻¹', 'Inverse tangent'),
    put('π', 'π', 'Pi', 'tool'), put('e', 'e', 'Euler’s number', 'tool'),
    tool(calc.degrees ? 'DEG' : 'RAD', calc.degrees ? 'Degrees. Switch to radians' : 'Radians. Switch to degrees', calc.toggleDegrees),
  ];

  const keys: Key[] = [
    tool('MC', 'Clear memory', calc.memoryClear),
    { ...put(plain(calc.memory).replace('-', '−'), 'MR', 'Recall memory'), kind: 'tool' },
    tool('M+', 'Add to memory', () => calc.memoryAdd(1)),
    tool('M−', 'Subtract from memory', () => calc.memoryAdd(-1)),
    tool('C', 'Clear', calc.clear),
    put('(', '(', 'Open bracket', 'tool'),
    put(')', ')', 'Close bracket', 'tool'),
    put('√', '√', 'Square root', 'tool'),
    put('ˣ√', 'ˣ√', 'Root: the degree, then this, then the number', 'tool'),
    tool('⌫', 'Delete', () => calc.erase(...selection())),
    put('7'), put('8'), put('9'), put('÷', '÷', 'Divide', 'op'), put('^', 'xʸ', 'Power', 'op'),
    put('4'), put('5'), put('6'), put('×', '×', 'Multiply', 'op'), put('%', '%', 'Percent', 'op'),
    put('1'), put('2'), put('3'), put('−', '−', 'Minus', 'op'), put('ans', 'ans', 'Last answer', 'op'),
    put('0'), put('.', '.', 'Decimal point'), put('+', '+', 'Plus', 'op'),
    { face: '=', label: 'Equals', kind: 'equals', press: calc.equals },
  ];
  // A recalled negative number needs brackets, or −3^2 would come out as −9.
  if (calc.memory < 0) keys[1] = { ...put(`(−${plain(-calc.memory)})`, 'MR', 'Recall memory'), kind: 'tool' };

  return (
    <div className="calc">
      <div className="display">
        <p className="status">
          {(calc.scientific || /sin|cos|tan/.test(calc.line.text)) && <span>{calc.degrees ? 'DEG' : 'RAD'}</span>}
          {calc.memory !== 0 && <span>M {shown(calc.memory)}</span>}
          {!calc.line.text && calc.last && <span className="last">{calc.last} =</span>}
        </p>
        <input
          ref={input}
          className="expression"
          aria-label="Expression"
          placeholder="Type a sum"
          inputMode="none"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={500}
          value={calc.line.text}
          onChange={(e) => calc.typed(e.target.value, e.target.selectionStart ?? e.target.value.length)}
        />
        <button className="result" style={{ '--length': Math.max(result.length, 5) } as React.CSSProperties} title="Copy result" aria-label={`Copy result ${result}`} onMouseDown={(e) => e.preventDefault()} onClick={() => {
          copyText(plain(calc.value));
        }}>
          <span aria-hidden="true">
            <Digits text={result} />
          </span>
        </button>
        <output className="sr" aria-live="polite">{calc.error || result}</output>
        <p className="error" aria-hidden="true">{calc.error}</p>
      </div>
      <div className={calc.scientific ? 'pads with-science' : 'pads'}>
        {calc.scientific && <Keypad keys={scientific} name="Scientific keys" className="science" />}
        <Keypad keys={keys} />
      </div>
    </div>
  );
}
