// Reads typed requests such as "5 mi to km".
import { evaluate } from '../calc/math';
import { findUnit, type Unit } from './units';

/** A number or a sum such as "3*12"; null if it is neither. */
export function amountOf(text: string): number | null {
  const result = evaluate(text, { ans: 0, degrees: true });
  return result.ok ? result.value : null;
}

export interface Query {
  amount: string;
  from: Unit;
  /** Missing when only an amount and unit were typed. */
  to?: Unit;
}

/** "5 mi" → the amount and its unit. No amount means one. */
function measured(text: string): { amount: string; from: Unit } | null {
  // The longest unit that the text ends with, so "sq mi" is not read as miles.
  for (let at = 0; at < text.length; at++) {
    const from = findUnit(text.slice(at));
    const amount = text.slice(0, at).trim();
    // A unit must not start in the middle of a word.
    if (!from || /[a-z]$/i.test(text.slice(0, at))) continue;
    if (!amount) return { amount: '1', from };
    if (amountOf(amount) !== null) return { amount, from };
  }
  return null;
}

export function parseQuery(input: string): Query | null {
  const text = input.trim().slice(0, 100);
  // "in" is both a unit and a joining word, so every place it could split is tried.
  const joins = /(\s+(?:to|in|as|into)\s+|\s*(?:=|->|→)\s*)/gi;
  for (let match = joins.exec(text); match; match = joins.exec(text)) {
    const left = measured(text.slice(0, match.index));
    const to = findUnit(text.slice(match.index + match[0].length));
    if (left && to && left.from.category === to.category) return { ...left, to };
    joins.lastIndex = match.index + 1;
  }
  return measured(text);
}
