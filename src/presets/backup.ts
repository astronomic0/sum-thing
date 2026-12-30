// The backup file, and the spreadsheet exports.
import { parseHistory, type Entry } from '../calc/history';
import { parseSaved } from '../calc/model';
import { parseConverter } from '../convert/model';
import { average, gradeFor, parseGpa, points, type Gpa, type Semester } from '../gpa/model';
import { parseTools } from '../gpa/plan';
import { parseSettings } from '../lib/settings';
import { parseThemes } from '../theme/themes';

const PREFIX = 'sumthing.';
const APP = 'sum-thing';

/** What goes into a backup file. Every part is checked by the same code that reads saved data. */
const SECTIONS: Record<string, (raw: unknown) => unknown> = {
  settings: (raw) => parseSettings(JSON.stringify(raw)),
  themes: parseThemes,
  calc: parseSaved,
  history: parseHistory,
  convert: parseConverter,
  gpa: parseGpa,
  tools: parseTools,
};

type Read = (key: string) => string | null;

function stored(read: Read, name: string): unknown {
  try {
    return JSON.parse(read(PREFIX + name) ?? 'null');
  } catch {
    return null; // A damaged entry is skipped rather than blocking everything else.
  }
}

export function makeBackup(read: Read): string {
  const data: Record<string, unknown> = {};
  for (const name of Object.keys(SECTIONS)) {
    const value = stored(read, name);
    if (value !== null) data[name] = value;
  }
  return JSON.stringify({ app: APP, format: 1, data }, null, 2);
}

/** Checks the whole file before returning anything to write. Throws a readable message. */
export function readBackup(text: string): Record<string, unknown> {
  let file: { app?: unknown; format?: unknown; data?: Record<string, unknown> };
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error('That file is not readable.');
  }
  if (file?.app !== APP || file.format !== 1 || typeof file.data !== 'object' || !file.data) {
    throw new Error('That is not a Sum Thing backup.');
  }
  const out: Record<string, unknown> = {};
  for (const [name, parse] of Object.entries(SECTIONS)) if (name in file.data) out[name] = parse(file.data[name]);
  return out;
}

/** Sums from both, newest first, each once. */
export const mergeHistory = (mine: Entry[], theirs: Entry[]): Entry[] =>
  parseHistory([...new Map([...mine, ...theirs].map((e) => [`${e.at} ${e.text}`, e])).values()].sort((a, b) => b.at - a.at));

const blank = (s: Semester) => s.courses.every((c) => !c.name.trim() && !c.grade.trim());

/**
 * Semesters from the file are added to yours; one with the same id is replaced by the file's.
 * The scale and boosts come from the file, since there is only one of each.
 */
export function mergeGpa(mine: Gpa, theirs: Gpa): Gpa {
  const incoming = new Map(theirs.semesters.map((s) => [s.id, s]));
  const known = new Set(mine.semesters.map((s) => s.id));
  const semesters = [
    // An untouched starting semester would only be clutter.
    ...mine.semesters.filter((s) => incoming.has(s.id) || !blank(s)).map((s) => incoming.get(s.id) ?? s),
    ...theirs.semesters.filter((s) => !known.has(s.id)),
  ];
  return parseGpa({ ...theirs, semesters });
}

/** The localStorage entries to write when restoring, given what is stored now. */
export function importEntries(file: Record<string, unknown>, read: Read): [key: string, value: string][] {
  return Object.entries(file).map(([name, value]) => {
    let next = value;
    if (name === 'history') next = mergeHistory(parseHistory(stored(read, name)), value as Entry[]);
    if (name === 'gpa' && read(PREFIX + name) !== null) next = mergeGpa(parseGpa(stored(read, name)), value as Gpa);
    return [PREFIX + name, JSON.stringify(next)];
  });
}

/** One CSV row. A cell a spreadsheet would run as a formula is kept as text. */
const row = (cells: (string | number)[]) =>
  cells
    .map((cell) => {
      const text = typeof cell === 'string' && /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : String(cell);
      return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
    })
    .join(',');

export const historyCsv = (history: Entry[]) =>
  [row(['When', 'Sum', 'Answer', 'Angles']), ...history.map((e) => row([new Date(e.at).toISOString(), e.text, e.value, e.degrees ? 'degrees' : 'radians']))].join('\n') + '\n';

export function gradesCsv(gpa: Gpa): string {
  const lines = [row(['Semester', 'Course', 'Grade', 'Letter', 'Credits', 'Level'])];
  for (const s of gpa.semesters) {
    for (const c of s.courses) {
      if (c.name || c.grade) lines.push(row([s.name, c.name, c.grade, gradeFor(c.grade, gpa.scale)?.letter ?? '', c.credits, c.level]));
    }
  }
  lines.push('', row(['Semester', 'Weighted', 'Unweighted', 'Credits']));
  const all = [...gpa.semesters, { name: 'Cumulative', courses: gpa.semesters.flatMap((s) => s.courses) }];
  for (const s of all) {
    const a = average(s.courses, gpa.scale, gpa.boosts);
    lines.push(row([s.name, points(a.weighted), points(a.unweighted), a.credits]));
  }
  return lines.join('\n') + '\n';
}
