import { describe, expect, it } from 'vitest';
import { addEntry, parseHistory, searchHistory, withAns, type Entry } from '../src/calc/history';

const entry = (text: string, value: number): Entry => ({ text, value, degrees: true, at: 1 });

describe('history', () => {
  it('writes the answer in place of ans', () => {
    expect(withAns('ans×2', 21)).toBe('21×2');
    expect(withAns('2ans', 5)).toBe('2(5)');
    expect(withAns('ans^2', -3)).toBe('(−3)^2');
  });
  it('searches sums and answers', () => {
    const all = [entry('√16', 4), entry('1000×2', 2000)];
    expect(searchHistory(all, 'sqrt')).toEqual([all[0]]);
    expect(searchHistory(all, '2,000')).toEqual([all[1]]);
    expect(searchHistory(all, '')).toEqual(all);
  });
  it('drops damaged entries and caps the length', () => {
    expect(parseHistory([entry('1+1', 2), { text: 'x' }, null])).toHaveLength(1);
    expect(parseHistory('nope')).toEqual([]);
    let many: Entry[] = [];
    for (let i = 0; i < 600; i++) many = addEntry(many, entry('1', i));
    expect(many).toHaveLength(500);
    expect(many[0]!.value).toBe(599);
  });
});
