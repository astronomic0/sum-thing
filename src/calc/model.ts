export interface Saved {
  ans: number;
  memory: number;
  /** The last thing worked out with "=", shown until you type again. */
  last: string;
  degrees: boolean;
  scientific: boolean;
}

const number = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

export function parseSaved(raw: unknown): Saved {
  const s = (typeof raw === 'object' && raw ? raw : {}) as Partial<Record<keyof Saved, unknown>>;
  return {
    ans: number(s.ans),
    memory: number(s.memory),
    last: typeof s.last === 'string' ? s.last.slice(0, 500) : '',
    degrees: s.degrees !== false,
    scientific: s.scientific === true,
  };
}
