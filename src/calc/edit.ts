// What typing and the keypad do to the expression, including undo.

export interface Line {
  text: string;
  caret: number;
}

export interface Editor {
  line: Line;
  past: Line[];
  future: Line[];
}

export const EMPTY: Editor = { line: { text: '', caret: 0 }, past: [], future: [] };

/** Typed words and keys become the symbols they stand for. */
export function symbols(text: string): string {
  return text.replaceAll('nthroot', 'ˣ√').replaceAll('pi', 'π').replaceAll('sqrt', '√').replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−');
}

/**
 * Takes the text as the box now holds it. Starting an empty line with an operator
 * carries on from the last answer; a minus only does so straight after "=".
 */
export function typed(editor: Editor, text: string, caret: number, afterEquals: boolean): Editor {
  const head = symbols(text.slice(0, caret));
  let next: Line = { text: head + symbols(text.slice(caret)), caret: head.length };
  if (!editor.line.text && (afterEquals ? /^[+−×÷^%!]/ : /^[+×÷^%!]/).test(next.text)) {
    next = { text: `ans${next.text}`, caret: next.caret + 3 };
  }
  if (next.text === editor.line.text) return { ...editor, line: next };
  return { line: next, past: [...editor.past, editor.line].slice(-200), future: [] };
}

/** A keypad press: puts `piece` in place of the selection. */
export function insert(editor: Editor, piece: string, start: number, end: number, afterEquals: boolean): Editor {
  const { text } = editor.line;
  return typed(editor, text.slice(0, start) + piece + text.slice(end), start + piece.length, afterEquals);
}

export function erase(editor: Editor, start: number, end: number): Editor {
  const { text } = editor.line;
  let from = start;
  // Words such as "ans" or "sin(" and the two-character root go in one press.
  if (start === end) from = Math.max(0, start - (/(ans|ˣ√|(a?(sin|cos|tan)|log|ln)\(?)$/.exec(text.slice(0, start))?.[0].length ?? 1));
  return typed(editor, text.slice(0, from) + text.slice(end), from, false);
}

export function undo(editor: Editor): Editor {
  const line = editor.past.at(-1);
  return line ? { line, past: editor.past.slice(0, -1), future: [editor.line, ...editor.future] } : editor;
}

export function redo(editor: Editor): Editor {
  const [line, ...future] = editor.future;
  return line ? { line, past: [...editor.past, editor.line], future } : editor;
}
