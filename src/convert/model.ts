import { CATEGORIES, unit, unitsIn, type Category } from './units';

export interface Pair {
  from: string;
  to: string;
}

export interface Converter {
  category: Category;
  /** The units last used in each category. */
  pairs: Record<Category, Pair>;
  /** What was typed, and in which of the two boxes. */
  amount: string;
  side: 'from' | 'to';
  favorites: Pair[];
  recents: Pair[];
}

const START: Record<Category, Pair> = {
  Length: { from: 'mi', to: 'km' },
  Weight: { from: 'lb', to: 'kg' },
  Temperature: { from: '°F', to: '°C' },
  Volume: { from: 'gal', to: 'L' },
  Area: { from: 'ft²', to: 'm²' },
  Speed: { from: 'mph', to: 'km/h' },
  Time: { from: 'h', to: 'min' },
  Data: { from: 'GB', to: 'MB' },
  Currency: { from: 'USD', to: 'EUR' },
};

const same = (a: Pair, b: Pair) => a.from === b.from && a.to === b.to;
export const categoryOf = (pair: Pair) => unit(pair.from)!.category;

function parsePair(raw: unknown): Pair | null {
  const p = raw as Partial<Pair> | null;
  const from = typeof p?.from === 'string' ? unit(p.from) : undefined;
  const to = typeof p?.to === 'string' ? unit(p.to) : undefined;
  return from && to && from.category === to.category ? { from: from.id, to: to.id } : null;
}

const parsePairs = (raw: unknown, limit: number) =>
  (Array.isArray(raw) ? raw : [])
    .map(parsePair)
    .filter((p): p is Pair => p !== null)
    .slice(0, limit);

export function parseConverter(raw: unknown): Converter {
  const s = (typeof raw === 'object' && raw ? raw : {}) as Partial<Record<keyof Converter, unknown>>;
  const saved = (typeof s.pairs === 'object' && s.pairs ? s.pairs : {}) as Partial<Record<Category, unknown>>;
  const pairs = { ...START };
  for (const category of CATEGORIES) {
    const pair = parsePair(saved[category]);
    if (pair && categoryOf(pair) === category) pairs[category] = pair;
  }
  return {
    category: CATEGORIES.find((c) => c === s.category) ?? 'Length',
    pairs,
    amount: typeof s.amount === 'string' ? s.amount.slice(0, 60) : '1',
    side: s.side === 'to' ? 'to' : 'from',
    favorites: parsePairs(s.favorites, 20),
    recents: parsePairs(s.recents, 6),
  };
}

export const currentPair = (c: Converter) => c.pairs[c.category];

export const setPair = (c: Converter, pair: Pair): Converter => {
  const category = categoryOf(pair);
  return { ...c, category, pairs: { ...c.pairs, [category]: pair } };
};

/** Picking the unit already on the other side swaps the two. */
export function pickUnit(c: Converter, side: 'from' | 'to', id: string): Converter {
  const pair = currentPair(c);
  const other = side === 'from' ? 'to' : 'from';
  if (!unitsIn(c.category).some((u) => u.id === id)) return c;
  return setPair(c, { ...pair, [side]: id, [other]: pair[other] === id ? pair[side] : pair[other] });
}

export const remember = (c: Converter): Converter => ({
  ...c,
  recents: [currentPair(c), ...c.recents.filter((p) => !same(p, currentPair(c)))].slice(0, 6),
});

export const isFavorite = (c: Converter) => c.favorites.some((p) => same(p, currentPair(c)));

export const toggleFavorite = (c: Converter): Converter => ({
  ...c,
  favorites: isFavorite(c) ? c.favorites.filter((p) => !same(p, currentPair(c))) : [currentPair(c), ...c.favorites].slice(0, 20),
});
