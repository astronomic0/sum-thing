import { describe, expect, it } from 'vitest';
import { parseConverter, pickUnit, remember, setPair, toggleFavorite } from '../src/convert/model';
import { parseQuery } from '../src/convert/query';
import { CATEGORIES, convert, findUnit, UNITS, unit, unitsIn } from '../src/convert/units';

const to = (value: number, from: string, into: string) => convert(value, unit(from)!, unit(into)!);

describe('convert', () => {
  it.each([
    [1, 'mi', 'km', 1.609344], [12, 'in', 'ft', 1], [1, 'kg', 'lb', 2.20462262185], [16, 'oz', 'lb', 1], [32, '°F', '°C', 0], [100, '°C', '°F', 212],
    [-40, '°C', '°F', -40], [0, 'K', '°C', -273.15], [1, 'gal', 'fl oz', 128], [3, 'tsp', 'tbsp', 1], [1, 'ac', 'ft²', 43560], [36, 'km/h', 'm/s', 10],
    [2, 'd', 'h', 48], [1, 'GiB', 'MiB', 1024], [1, 'MB', 'Mbit', 8],
  ])('%d %s is %s', (value, from, into, out) => expect(to(value, from, into)).toBe(out));

  it('gets back where it started for every pair', () => {
    for (const category of CATEGORIES.filter((c) => c !== 'Currency')) {
      for (const a of unitsIn(category)) {
        for (const b of unitsIn(category)) {
          const back = convert(convert(123.456, a, b), b, a);
          expect(Math.abs(back - 123.456), `${a.id} ${b.id}`).toBeLessThan(1e-5);
        }
      }
    }
  });

  it('has one unit for each id and spelling', () => {
    for (const u of UNITS.filter((u) => u.category !== 'Currency')) for (const spelling of [u.id, u.name, ...u.aliases]) expect(findUnit(spelling)?.id, spelling).toBe(u.id);
  });
});

describe('parseQuery', () => {
  const read = (text: string) => {
    const q = parseQuery(text);
    return q ? [q.amount, q.from.id, q.to?.id] : null;
  };
  it.each([
    ['5 mi to km', ['5', 'mi', 'km']], ['5mi in km', ['5', 'mi', 'km']], ['5 in to cm', ['5', 'in', 'cm']], ['5 cm in in', ['5', 'cm', 'in']],
    ['72 f in c', ['72', '°F', '°C']], ['-40 °C = °F', ['-40', '°C', '°F']], ['2 GB -> MiB', ['2', 'GB', 'MiB']], ['3*4 sq ft as m2', ['3*4', 'ft²', 'm²']],
    ['mph to km/h', ['1', 'mph', 'km/h']], ['10 sq mi to km2', ['10', 'mi²', 'km²']], ['1,000 m to km', ['1,000', 'm', 'km']], ['5 fl oz to ml', ['5', 'fl oz', 'mL']],
    ['5 miles', ['5', 'mi', undefined]],
  ])('%s', (text, out) => expect(read(text as string)).toEqual(out));
  it('refuses what it cannot read', () => {
    for (const text of ['', 'hello', '5', '5 mi to kg', '5 xyz to km']) expect(read(text)?.[2], text).toBeUndefined();
    expect(read('5')).toBeNull();
  });
});

describe('converter state', () => {
  const start = parseConverter(null);
  it('swaps when a side picks the other unit, and ignores other kinds', () => {
    expect(pickUnit(start, 'from', 'km').pairs.Length).toEqual({ from: 'km', to: 'mi' });
    expect(pickUnit(start, 'from', 'kg')).toBe(start);
  });
  it('keeps favorites and up to six recents', () => {
    expect(toggleFavorite(toggleFavorite(start)).favorites).toEqual([]);
    let s = start;
    for (const id of ['mm', 'cm', 'm', 'in', 'ft', 'yd', 'nmi', 'mm']) s = remember(setPair(s, { from: id, to: 'km' }));
    expect(s.recents).toHaveLength(6);
    expect(s.recents[0]).toEqual({ from: 'mm', to: 'km' });
  });
  it('drops damaged data', () => {
    const s = parseConverter({ category: 'Nonsense', pairs: { Length: { from: 'kg', to: 'lb' } }, favorites: [{ from: 'm', to: 'kg' }, null], side: 'up' });
    expect(s).toEqual(start);
  });
});
