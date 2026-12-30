import { describe, expect, it } from 'vitest';
import { parseGpa } from '../src/gpa/model';
import { gradesCsv, historyCsv, importEntries, makeBackup, readBackup } from '../src/presets/backup';
import { parseThemes } from '../src/theme/themes';

const store = (data: Record<string, unknown>) => (key: string) => (key in data ? JSON.stringify(data[key]) : null);
const gpa = (id: string, grade: string) => ({ semesters: [{ id, name: id, courses: [{ id: 'c', name: '=1+1', grade, credits: '1' }] }] });
const entry = (at: number) => ({ text: `${at}+0`, value: at, degrees: true, at });

describe('backup', () => {
  it('survives a round trip', () => {
    const file = makeBackup(store({ 'sumthing.history': [entry(1)], 'sumthing.gpa': gpa('a', 'B') }));
    const read = readBackup(file);
    expect(read.history).toEqual([entry(1)]);
    expect(Object.keys(read)).toEqual(['history', 'gpa']);
  });
  it('refuses files that are not its own', () => {
    expect(() => readBackup('nope')).toThrow('not readable');
    expect(() => readBackup(JSON.stringify({ app: 'noteorious', format: 1, data: {} }))).toThrow('not a Sum Thing');
  });
  it('checks what is inside', () => {
    const read = readBackup(JSON.stringify({ app: 'sum-thing', format: 1, data: { history: [null, { text: 5 }], settings: { theme: '<x>' }, extra: 1 } }));
    expect(read.history).toEqual([]);
    expect(read.settings).toMatchObject({ theme: 'system' });
    expect(read).not.toHaveProperty('extra');
  });
  it('adds history and semesters to what is there', () => {
    const file = readBackup(makeBackup(store({ 'sumthing.history': [entry(2), entry(1)], 'sumthing.gpa': gpa('b', 'A') })));
    const out = Object.fromEntries(importEntries(file, store({ 'sumthing.history': [entry(3), entry(1)], 'sumthing.gpa': gpa('a', 'C') })));
    expect(JSON.parse(out['sumthing.history']!).map((e: { at: number }) => e.at)).toEqual([3, 2, 1]);
    expect(JSON.parse(out['sumthing.gpa']!).semesters.map((s: { id: string }) => s.id)).toEqual(['a', 'b']);
  });
  it('drops an untouched semester when restoring', () => {
    const file = readBackup(makeBackup(store({ 'sumthing.gpa': gpa('b', 'A') })));
    const [[, value]] = importEntries(file, store({ 'sumthing.gpa': parseGpa(null) })) as [[string, string]];
    expect(JSON.parse(value).semesters).toHaveLength(1);
  });
  it('writes CSV a spreadsheet will not run', () => {
    expect(gradesCsv(parseGpa(gpa('a', 'B')))).toContain("a,'=1+1,B,B,1,Regular");
    expect(historyCsv([entry(0)]).split('\n')[1]).toBe('1970-01-01T00:00:00.000Z,0+0,0,degrees');
  });
  it('keeps only sound custom themes', () => {
    const good = { id: 'custom-a', name: 'x'.repeat(50), bg: '#000000', ink: '#ffffff', accent: '#ff0000', control: '#222222', evil: 1 };
    const [theme] = parseThemes([good, { ...good, bg: 'url(x)' }, { ...good, id: 'dark' }]);
    expect(theme!.name).toHaveLength(24);
    expect(theme).not.toHaveProperty('evil');
  });
});
