import { useEffect, useRef } from 'react';
import { plain, shown } from '../calc/format';
import { useCalc } from '../calc/useCalc';
import { copyText } from '../lib/copy';
import { setSound } from '../lib/sound';
import { usePersisted } from '../lib/usePersisted';
import { useSettings } from '../lib/useSettings';
import { useTheme } from '../lib/useTheme';
import { parseThemes } from '../theme/themes';
import { Digits } from '../ui/Digits';

/** The small calculator that opens from the menu bar. It shares history and memory with the window. */
export function QuickView() {
  const [settings] = useSettings();
  const [themes] = usePersisted('themes', parseThemes);
  useTheme(settings, themes);
  setSound(settings.sound, settings.pack);
  const calc = useCalc();
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(calc);
  latest.current = calc;
  const result = shown(calc.value);

  useEffect(() => {
    const focus = () => input.current!.focus();
    focus();
    addEventListener('focus', focus);
    // ⌘C with nothing selected copies the answer.
    const copy = (e: ClipboardEvent) => {
      const box = input.current!;
      if (box.selectionStart !== box.selectionEnd) return;
      e.clipboardData?.setData('text/plain', plain(latest.current.value));
      e.preventDefault();
    };
    document.addEventListener('copy', copy);
    return () => {
      removeEventListener('focus', focus);
      document.removeEventListener('copy', copy);
    };
  }, []);

  useEffect(() => input.current!.setSelectionRange(calc.line.caret, calc.line.caret), [calc.line]);

  return (
    <div className="quick-calc">
      <input
        ref={input}
        className="expression"
        aria-label="Expression"
        placeholder={calc.last ? `${calc.last} =` : 'Type a sum'}
        autoComplete="off"
        spellCheck={false}
        maxLength={500}
        value={calc.line.text}
        onChange={(e) => calc.typed(e.target.value, e.target.selectionStart ?? e.target.value.length)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            calc.equals();
          } else if (e.key === 'Escape') {
            if (calc.line.text) calc.clear();
            else window.desktop?.hideQuick();
          } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            if (e.shiftKey) calc.redo();
            else calc.undo();
          }
        }}
      />
      <output className="result" style={{ '--length': Math.max(result.length, 6) } as React.CSSProperties}>
        <span className="sr">{result}</span>
        <span aria-hidden="true">
          <Digits text={result} />
        </span>
      </output>
      <p className="error" role="alert">
        {calc.error}
      </p>
      <div className="quick-foot">
        <button className="text" onClick={() => copyText(plain(calc.value))}>
          Copy
        </button>
        <span>Enter keeps it · Esc closes</span>
        <button className="text" onClick={() => window.desktop?.openMain()}>
          Open app
        </button>
      </div>
    </div>
  );
}
