import { symbols } from './edit';
import { plain, shown } from './format';

export interface Entry {
  text: string;
  value: number;
  degrees: boolean;
  /** When it was worked out, in ms. */
  at: number;
}

const LIMIT = 500;

/** Newest first. */
export const addEntry = (history: Entry[], entry: Entry): Entry[] => [entry, ...history].slice(0, LIMIT);

export function parseHistory(raw: unknown): Entry[] {
  return (Array.isArray(raw) ? raw : [])
    .filter(
      (e): e is Entry =>
        typeof e?.text === 'string' && e.text.length > 0 && e.text.length <= 1000 && Number.isFinite(e.value) && typeof e.degrees === 'boolean' && Number.isFinite(e.at),
    )
    .slice(0, LIMIT);
}

/** Writes the answer in place of `ans`, so the sum still means the same later. */
export function withAns(text: string, ans: number): string {
  const number = plain(ans).replaceAll('-', '−');
  return text.replace(/ans/g, (_, at: number) => (ans < 0 || /[\d.πe]$/.test(text.slice(0, at)) ? `(${number})` : number));
}

/** Entries whose sum or answer contains what was typed. */
export function searchHistory(history: Entry[], query: string): Entry[] {
  const tidy = (text: string) => symbols(text.toLowerCase()).replace(/[\s,]/g, '');
  const wanted = tidy(query);
  return history.filter((e) => [e.text, shown(e.value)].some((field) => tidy(field).includes(wanted)));
}
