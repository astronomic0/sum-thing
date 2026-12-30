import { describe, expect, it } from 'vitest';
import { DEFAULT_BOOSTS, DEFAULT_SCALE, editCourse, parseGpa } from '../src/gpa/model';
import { ceiling, finalScore, letterFor, needed, numberIn, parseTools, roundUp } from '../src/gpa/plan';

describe('target', () => {
  const have = { gpa: 3, credits: 10 };
  it('finds the average needed', () => {
    expect(needed(have, 3.5, 10, 4)).toEqual({ kind: 'need', average: 4 });
    expect(needed({ gpa: null, credits: 0 }, 3.2, 5, 4)).toMatchObject({ kind: 'need' });
  });
  it('says when it is impossible, or already done', () => {
    expect(needed(have, 3.6, 10, 4)).toEqual({ kind: 'impossible', average: 4.2, best: 3.5 });
    expect(needed(have, 1, 2, 4)).toEqual({ kind: 'secured' });
  });
  it('knows the most a course can be worth', () => {
    expect(ceiling(DEFAULT_SCALE, DEFAULT_BOOSTS, false)).toBe(4);
    expect(ceiling(DEFAULT_SCALE, DEFAULT_BOOSTS, true)).toBe(5);
  });
});

describe('final exam', () => {
  it('finds the score needed', () => {
    expect(finalScore(88, 20, 90)).toBeCloseTo(98);
    expect(finalScore(95, 10, 80)).toBeLessThan(0);
    expect(finalScore(70, 20, 90)).toBeCloseTo(170);
  });
  it('rounds up, never down', () => {
    expect(roundUp(89.01, 1)).toBe(89.1);
    expect(roundUp(finalScore(88, 20, 90), 1)).toBe(98);
    expect(letterFor(98, DEFAULT_SCALE)).toBe('A');
  });
  it('reads boxes', () => {
    expect(numberIn(' 85 % ', 100)).toBe(85);
    for (const text of ['', '%', '-1', '101', 'x']) expect(numberIn(text, 100), text).toBeNull();
    expect(parseTools({ current: 5, weighted: 'yes' })).toMatchObject({ current: '', weighted: false, weight: '20' });
  });
});

describe('what-if', () => {
  it('changes a copy and leaves the original alone', () => {
    const saved = parseGpa({ semesters: [{ id: 's', courses: [{ id: 'c', grade: 'B', credits: '1' }] }] });
    const before = JSON.stringify(saved);
    const trial = editCourse(saved, 'c', { grade: 'A' });
    expect(trial.semesters[0]!.courses[0]!.grade).toBe('A');
    expect(JSON.stringify(saved)).toBe(before);
  });
});
