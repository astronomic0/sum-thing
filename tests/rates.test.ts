import { describe, expect, it } from 'vitest';
import { parseQuery } from '../src/convert/query';
import { isStale, pairDate, parseRates, readRates } from '../src/convert/rates';
import { convert, findUnit, priced, roundMoney, unit } from '../src/convert/units';

const NOW = Date.parse('2026-12-30T12:00:00Z');
const answer = [
  { date: '2026-12-30', base: 'USD', quote: 'EUR', rate: 0.8 },
  { date: '2026-12-29', base: 'USD', quote: 'GBP', rate: 0.5 },
  { date: '2026-12-30', base: 'USD', quote: 'BAD', rate: -1 },
];

describe('rates', () => {
  const rates = readRates(answer, NOW)!;
  it('keeps only sound rows and adds the dollar', () => {
    expect(Object.keys(rates.rates).sort()).toEqual(['EUR', 'GBP', 'USD']);
    expect(readRates({ message: 'no' }, NOW)).toBeNull();
    expect(readRates([], NOW)).toBeNull();
  });
  it('survives saving, and refuses damaged copies', () => {
    expect(parseRates(JSON.parse(JSON.stringify(rates)))).toEqual(rates);
    expect(parseRates({ at: NOW, rates: { EUR: { value: 'x', date: '2026-12-30' } } })).toBeNull();
    expect(parseRates('junk')).toBeNull();
  });
  it('dates a pair by its older rate', () => {
    expect(pairDate(rates, 'USD', 'EUR')).toBe('2026-12-30');
    expect(pairDate(rates, 'EUR', 'GBP')).toBe('2026-12-29');
    expect(pairDate(rates, 'EUR', 'JPY')).toBeNull();
  });
  it('knows when rates are old', () => {
    expect(isStale(rates, '2026-12-30', NOW)).toBe(false);
    expect(isStale(rates, '2026-12-30', NOW + 25 * 3600_000)).toBe(true);
    expect(isStale(rates, '2026-12-20', NOW)).toBe(true);
  });
  it('converts across the dollar', () => {
    const eur = priced(unit('EUR')!, 0.8);
    const gbp = priced(unit('GBP')!, 0.5);
    expect(convert(8, eur, gbp)).toBe(5);
    expect(convert(convert(123.45, eur, gbp), gbp, eur)).toBe(123.45);
    expect(convert(1, eur, priced(unit('JPY')!, undefined))).toBeNaN();
  });
  it('rounds like money', () => {
    expect(roundMoney(12.3456, 'USD')).toBe(12.35);
    expect(roundMoney(1234.56, 'JPY')).toBe(1235);
    expect(roundMoney(0.00012345, 'USD')).toBe(0.0001234);
  });
  it('reads typed currencies without stealing unit names', () => {
    expect(parseQuery('20 usd to eur')?.to?.id).toBe('EUR');
    expect(parseQuery('5 euros in dollars')?.from.id).toBe('EUR');
    expect(findUnit('cup')?.category).toBe('Volume');
    expect(findUnit('CUP')?.category).toBe('Currency');
    expect(findUnit('pounds')?.id).toBe('lb');
  });
});
