// "What do I need?": the target GPA and final exam calculators.
import { average, gradeFor, LEVELS, type Course, type Grade, type Level } from './model';

/** The most points one course can be worth. */
export function ceiling(scale: Grade[], boosts: Record<Level, number>, weighted: boolean): number {
  const best = (level: Level) => {
    const perfect = (letter: string): Course => ({ id: '', name: '', grade: letter, credits: '1', level });
    return Math.max(...scale.map((g) => average([perfect(g.letter)], scale, boosts)[weighted ? 'weighted' : 'unweighted']!));
  };
  return Math.max(...LEVELS.map(best));
}

export type Need =
  | { kind: 'need'; average: number }
  /** The target holds even if every remaining course scores nothing. */
  | { kind: 'secured' }
  | { kind: 'impossible'; average: number; best: number };

/** The average needed over `remaining` credits to finish at `target`. */
export function needed(have: { gpa: number | null; credits: number }, target: number, remaining: number, max: number): Need {
  const earned = (have.gpa ?? 0) * have.credits;
  const average = (target * (have.credits + remaining) - earned) / remaining;
  // A whisker of floating point must not turn "exactly the top grade" into impossible.
  if (average <= 1e-9) return { kind: 'secured' };
  if (average > max + 1e-9) return { kind: 'impossible', average, best: (earned + max * remaining) / (have.credits + remaining) };
  return { kind: 'need', average };
}

/** Rounded up, so that scoring what is shown is always enough. */
export const roundUp = (n: number, places: number) => Math.ceil(n * 10 ** places - 1e-7) / 10 ** places;

/**
 * The final exam score needed: `current` and `target` are course percentages,
 * `weight` is the final's share of the grade, in percent.
 */
export const finalScore = (current: number, weight: number, target: number) => (target - current * (1 - weight / 100)) / (weight / 100);

/** A box's text as a number from 0 to `max`, or null. A % sign is allowed. */
export function numberIn(text: string, max: number): number | null {
  const tidy = text.trim().replace(/%$/, '').trim();
  const n = Number(tidy);
  return tidy && Number.isFinite(n) && n >= 0 && n <= max ? n : null;
}

export const letterFor = (percent: number, scale: Grade[]) => gradeFor(String(Math.max(0, Math.min(200, percent))), scale)?.letter ?? null;

export interface Tools {
  target: string;
  remaining: string;
  weighted: boolean;
  current: string;
  weight: string;
  goal: string;
}

export function parseTools(raw: unknown): Tools {
  const s = (typeof raw === 'object' && raw ? raw : {}) as Partial<Record<keyof Tools, unknown>>;
  const text = (value: unknown, fallback: string) => (typeof value === 'string' ? value.slice(0, 8) : fallback);
  return {
    target: text(s.target, '3.5'),
    remaining: text(s.remaining, '6'),
    weighted: s.weighted === true,
    current: text(s.current, ''),
    weight: text(s.weight, '20'),
    goal: text(s.goal, '90'),
  };
}
