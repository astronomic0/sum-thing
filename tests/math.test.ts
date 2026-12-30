import { describe, expect, it } from 'vitest';
import { evaluate, preview } from '../src/calc/math';
import { plain, shown } from '../src/calc/format';
import { parseSaved } from '../src/calc/model';

const value = (text: string, ans = 0) => {
  const r = evaluate(text, { ans, degrees: true });
  return r.ok ? r.value : r.error;
};

describe('evaluate', () => {
  it.each([
    ['1+2×3', 7], ['(1+2)×3', 9], ['8÷2÷2', 2], ['10-2-3', 5], ['2^3^2', 512], ['2(3+1)', 8], ['(2)(3)', 6], ['2√9', 6], ['2(3', 6],
  ])('precedence: %s', (text, out) => expect(value(text as string)).toBe(out));
  it.each([
    ['-2^2', -4], ['(-2)^2', 4], ['2^-1', 0.5], ['3--2', 5], ['-3×-3', 9], ['3ˣ√-8', -2],
  ])('negatives: %s', (text, out) => expect(value(text as string)).toBe(out));
  it.each([
    ['200+10%', 220], ['200-10%', 180], ['200×10%', 20], ['200÷10%', 2000], ['10%', 0.1], ['200+(10%)', 200.1], ['100+10%+10%', 121], ['200+-10%', 180], ['50%×200', 100],
  ])('percent: %s', (text, out) => expect(value(text as string)).toBe(out));
  it.each([
    ['0.1+0.2', 0.3], ['1-0.9-0.1', 0], ['1÷3×3', 1], ['√2×√2', 2], ['1,000+1', 1001], ['sqrt16', 4], ['3nthroot8', 2], ['1000000×1000000', 1e12],
  ])('rounding and input: %s', (text, out) => expect(value(text as string)).toBe(out));
  it('uses the last answer', () => {
    expect(value('ans×2', 21)).toBe(42);
    expect(value('2ans', 5)).toBe(10);
  });
  it('explains errors briefly', () => {
    expect(value('1÷0')).toBe("Can't divide by zero");
    expect(value('0^-1')).toBe("Can't divide by zero");
    expect(value('√-4')).toBe('No real root');
    expect(value('(-8)^0.5')).toBe('Not a real number');
    expect(value('10^999')).toBe('Number is too big');
    expect(value('2+*3')).toBe('Check the expression');
    expect(value('2 3')).toBe('Check the expression');
    expect(value('alert(1)')).toBe('Check the expression');
    expect(value('('.repeat(400))).toBe('Too many brackets or signs');
  });
});

describe('scientific', () => {
  it.each([
    ['sin30', 0.5], ['sin(30)^2', 0.25], ['cos(90)', 0], ['sin(180)', 0], ['tan45', 1], ['asin(0.5)', 30], ['arccos(0)', 90], ['ln(e)', 1], ['log1000', 3],
    ['5!', 120], ['0!', 1], ['-3!', -6], ['√(4)^2', 4], ['2π', 6.28318530718], ['pi', 3.14159265359], ['2e', 5.43656365692], ['2sin(30)', 1],
  ])('%s', (text, out) => expect(value(text as string)).toBe(out));
  it('works in radians', () => {
    const rad = (text: string) => evaluate(text, { ans: 0, degrees: false });
    expect(rad('sin(π)')).toEqual({ ok: true, value: 0 });
    expect(rad('cos(π)')).toEqual({ ok: true, value: -1 });
  });
  it('explains errors', () => {
    expect(value('tan90')).toBe('Not defined');
    expect(value('ln0')).toBe('Not defined');
    expect(value('ln(-1)')).toBe('Not a real number');
    expect(value('asin2')).toBe('Not a real number');
    expect(value('2.5!')).toBe('Factorial needs a whole number');
    expect(value('171!')).toBe('Number is too big');
  });
});

describe('preview', () => {
  const live = (text: string) => preview(text, { ans: 7, degrees: true });
  it('ignores an unfinished ending', () => {
    for (const text of ['2+', '2+(', '2+sq', '2×√', '2+an', '2 + 3ˣ√', '2+sin(', '2+e+']) expect(live(text)?.ok).toBe(true);
    expect(live('(')).toBeNull();
    expect(live('1+ans')).toEqual({ ok: true, value: 8 });
  });
});

describe('format', () => {
  it('groups thousands and keeps tiny and huge numbers short', () => {
    expect(shown(-1234567.5)).toBe('−1,234,567.5');
    expect(shown(0.000001)).toBe('0.000001');
    expect(plain(1.5e20)).toBe('1.5E20');
    expect(shown(1e-12)).toBe('1E−12');
  });
});

describe('round trip', () => {
  it('reads back anything it writes', () => {
    for (const n of [0, 42, 0.000001, 1.5e20, 2.5e-12]) expect(value(plain(n))).toBe(n);
  });
});

describe('parseSaved', () => {
  it('drops damaged values', () => {
    expect(parseSaved({ ans: 'x', memory: Infinity, last: 5 })).toEqual({ ans: 0, memory: 0, last: '', degrees: true, scientific: false });
  });
});
