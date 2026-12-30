// Exchange rates from Frankfurter, which needs no key. Only this file talks to it.
// The request always asks for every rate against the dollar, so it says nothing about what you convert.

export const RATES_URL = 'https://api.frankfurter.dev/v2/rates?base=USD';

/** A currency's units to the US dollar, and the day that rate is for. */
export interface Rate {
  value: number;
  date: string;
}

export interface Rates {
  rates: Record<string, Rate>;
  /** When they were fetched, in ms. */
  at: number;
}

const DAY = 24 * 60 * 60 * 1000;

const rate = (code: unknown, value: unknown, date: unknown): [string, Rate] | null =>
  typeof code === 'string' && /^[A-Z]{3}$/.test(code) && typeof value === 'number' && value > 0 && Number.isFinite(value) && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? [code, { value, date }]
    : null;

/** Reads the service's answer. Null if it holds nothing usable. */
export function readRates(json: unknown, now: number): Rates | null {
  const found = (Array.isArray(json) ? json : []).map((row) => rate(row?.quote, row?.rate, row?.date)).filter((r) => r !== null);
  const newest = found.map(([, r]) => r.date).sort().at(-1);
  if (!newest) return null;
  return { rates: { ...Object.fromEntries(found), USD: { value: 1, date: newest } }, at: now };
}

/** Reads the copy kept on the device. */
export function parseRates(raw: unknown): Rates | null {
  const saved = raw as { rates?: Record<string, Partial<Rate>>; at?: unknown } | null;
  if (typeof saved?.at !== 'number' || typeof saved.rates !== 'object' || !saved.rates) return null;
  const found = Object.entries(saved.rates)
    .map(([code, r]) => rate(code, r?.value, r?.date))
    .filter((r) => r !== null);
  return found.length ? { rates: Object.fromEntries(found), at: saved.at } : null;
}

/** A pair is only as fresh as its older rate. The dollar is the yardstick, so it does not count. */
export function pairDate(rates: Rates, from: string, to: string): string | null {
  if (!rates.rates[from] || !rates.rates[to]) return null;
  const dates = [from, to].filter((c) => c !== 'USD').map((c) => rates.rates[c]!.date);
  return dates.sort()[0] ?? rates.rates.USD!.date;
}

/** Old if a day has passed without a new fetch, or the rate is from over five days ago (weekends and holidays are normal). */
export const isStale = (rates: Rates, date: string, now: number) => now - rates.at > DAY || now - Date.parse(date) > 5 * DAY;
