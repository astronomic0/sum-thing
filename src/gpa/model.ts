// Grades, scales and averages. All pure.

export const LEVELS = ['Regular', 'Honors', 'AP/Dual Enrollment'] as const;
export type Level = (typeof LEVELS)[number];

export interface Grade {
  letter: string;
  points: number;
  /** The lowest percentage that earns this letter. */
  from: number;
}

export interface Course {
  id: string;
  name: string;
  /** A letter or a percentage, as typed. */
  grade: string;
  credits: string;
  level: Level;
}

export interface Semester {
  id: string;
  name: string;
  courses: Course[];
}

export interface Gpa {
  semesters: Semester[];
  selected: string;
  scale: Grade[];
  boosts: Record<Level, number>;
}

const MAX_SEMESTERS = 40;
const MAX_COURSES = 30;

export const DEFAULT_SCALE: Grade[] = [
  { letter: 'A', points: 4, from: 90 },
  { letter: 'B', points: 3, from: 80 },
  { letter: 'C', points: 2, from: 70 },
  { letter: 'D', points: 1, from: 60 },
  { letter: 'F', points: 0, from: 0 },
];
export const DEFAULT_BOOSTS: Record<Level, number> = { Regular: 0, Honors: 0.5, 'AP/Dual Enrollment': 1 };

const id = () => crypto.randomUUID();
export const newCourse = (): Course => ({ id: id(), name: '', grade: '', credits: '1', level: 'Regular' });
export const newSemester = (number: number): Semester => ({ id: id(), name: `Semester ${number}`, courses: [newCourse()] });

const tidy = (letter: string) => letter.trim().toUpperCase().replaceAll('−', '-');

/** The grade a letter or percentage stands for; null if it is neither. */
export function gradeFor(text: string, scale: Grade[]): Grade | null {
  const wanted = tidy(text);
  if (!wanted) return null;
  const letter = scale.find((g) => tidy(g.letter) === wanted);
  if (letter) return letter;
  const percent = /^(\d+(\.\d+)?|\.\d+)\s*%?$/.exec(wanted);
  if (!percent || Number(percent[1]) > 200) return null;
  return [...scale].sort((a, b) => b.from - a.from).find((g) => Number(percent[1]) >= g.from) ?? null;
}

export function creditsOf(text: string): number | null {
  const n = Number(text);
  return text.trim() && Number.isFinite(n) && n > 0 && n <= 100 ? n : null;
}

export interface Average {
  /** Null until a course has both a grade and credits. */
  weighted: number | null;
  unweighted: number | null;
  credits: number;
}

export function average(courses: Course[], scale: Grade[], boosts: Record<Level, number>): Average {
  let credits = 0;
  let plain = 0;
  let boosted = 0;
  for (const course of courses) {
    const grade = gradeFor(course.grade, scale);
    const worth = creditsOf(course.credits);
    if (!grade || worth === null) continue;
    // Honors and AP add nothing to a D or an F.
    const boost = /^[DF]/.test(tidy(grade.letter)) ? 0 : boosts[course.level];
    credits += worth;
    plain += grade.points * worth;
    boosted += (grade.points + boost) * worth;
  }
  return { weighted: credits ? boosted / credits : null, unweighted: credits ? plain / credits : null, credits };
}

export const cumulative = (gpa: Gpa): Average => average(gpa.semesters.flatMap((s) => s.courses), gpa.scale, gpa.boosts);

/** Two decimals, with a half rounding up despite floating point. */
export const points = (n: number | null) => (n === null ? '—' : (Math.round(n * 100 + 1e-7) / 100).toFixed(2));

const text = (value: unknown, limit: number) => (typeof value === 'string' ? value.slice(0, limit) : '');
const between = (value: unknown, max: number): value is number => typeof value === 'number' && value >= 0 && value <= max;
const list = (value: unknown, limit: number): Record<string, unknown>[] =>
  (Array.isArray(value) ? value : []).filter((x) => typeof x === 'object' && x !== null).slice(0, limit);

function parseScale(raw: unknown): Grade[] {
  const rows = list(raw, 20)
    .filter((g) => text(g.letter, 3).trim() && between(g.points, 10) && between(g.from, 200))
    .map((g) => ({ letter: text(g.letter, 3), points: g.points as number, from: g.from as number }));
  return rows.length ? rows : DEFAULT_SCALE;
}

/** Reads saved or imported data, dropping whatever is damaged. */
export function parseGpa(raw: unknown): Gpa {
  const s = (typeof raw === 'object' && raw ? raw : {}) as Record<string, unknown>;
  const boosts = { ...DEFAULT_BOOSTS };
  for (const level of LEVELS) {
    const value = (s.boosts as Record<string, unknown> | undefined)?.[level];
    if (between(value, 5)) boosts[level] = value;
  }
  const semesters = list(s.semesters, MAX_SEMESTERS).map((semester, i) => ({
    id: text(semester.id, 60) || id(),
    name: text(semester.name, 40) || `Semester ${i + 1}`,
    courses: list(semester.courses, MAX_COURSES).map((c) => ({
      id: text(c.id, 60) || id(),
      name: text(c.name, 60),
      grade: text(c.grade, 8),
      credits: text(c.credits, 6),
      level: LEVELS.find((l) => l === c.level) ?? 'Regular',
    })),
  }));
  if (!semesters.length) semesters.push(newSemester(1));
  const selected = semesters.find((x) => x.id === s.selected)?.id ?? semesters.at(-1)!.id;
  return { semesters, selected, scale: parseScale(s.scale), boosts };
}

export const current = (gpa: Gpa) => gpa.semesters.find((s) => s.id === gpa.selected) ?? gpa.semesters.at(-1)!;

const editCurrent = (gpa: Gpa, change: (s: Semester) => Semester): Gpa => {
  const target = current(gpa).id;
  return { ...gpa, semesters: gpa.semesters.map((s) => (s.id === target ? change(s) : s)) };
};

export const addCourse = (gpa: Gpa) => editCurrent(gpa, (s) => (s.courses.length >= MAX_COURSES ? s : { ...s, courses: [...s.courses, newCourse()] }));
export const editCourse = (gpa: Gpa, courseId: string, change: Partial<Course>) =>
  editCurrent(gpa, (s) => ({ ...s, courses: s.courses.map((c) => (c.id === courseId ? { ...c, ...change } : c)) }));
export const removeCourse = (gpa: Gpa, courseId: string) => editCurrent(gpa, (s) => ({ ...s, courses: s.courses.filter((c) => c.id !== courseId) }));
export const renameSemester = (gpa: Gpa, name: string) => editCurrent(gpa, (s) => ({ ...s, name: name.slice(0, 40) }));

export function addSemester(gpa: Gpa): Gpa {
  if (gpa.semesters.length >= MAX_SEMESTERS) return gpa;
  const semester = newSemester(gpa.semesters.length + 1);
  return { ...gpa, semesters: [...gpa.semesters, semester], selected: semester.id };
}

/** There is always at least one semester. */
export function removeSemester(gpa: Gpa): Gpa {
  const rest = gpa.semesters.filter((s) => s.id !== current(gpa).id);
  const semesters = rest.length ? rest : [newSemester(1)];
  return { ...gpa, semesters, selected: semesters.at(-1)!.id };
}
