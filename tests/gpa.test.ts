import { describe, expect, it } from 'vitest';
import {
  addCourse, addSemester, average, cumulative, DEFAULT_BOOSTS, DEFAULT_SCALE, gradeFor, parseGpa, points, removeCourse, removeSemester, type Course, type Level,
} from '../src/gpa/model';

const course = (grade: string, credits = '1', level: Level = 'Regular'): Course => ({ id: grade, name: '', grade, credits, level });
const of = (...courses: Course[]) => average(courses, DEFAULT_SCALE, DEFAULT_BOOSTS);

describe('grades', () => {
  it('reads letters and percentages', () => {
    for (const [text, letter] of [['a', 'A'], ['93', 'A'], ['90%', 'A'], ['89.9', 'B'], ['60', 'D'], ['59', 'F'], ['0', 'F'], ['104', 'A']]) {
      expect(gradeFor(text!, DEFAULT_SCALE)?.letter, text).toBe(letter);
    }
    for (const text of ['', 'E', 'A+', '-5', '999', 'abc']) expect(gradeFor(text, DEFAULT_SCALE), text).toBeNull();
  });
  it('accepts either minus sign in an edited scale', () => {
    const scale = [{ letter: 'A-', points: 3.7, from: 90 }, ...DEFAULT_SCALE];
    expect(gradeFor('a−', scale)?.points).toBe(3.7);
  });
});

describe('average', () => {
  it('weighs by credits and adds level boosts', () => {
    const a = of(course('A', '1', 'AP/Dual Enrollment'), course('B', '0.5', 'Honors'), course('C'));
    expect(points(a.unweighted)).toBe('3.00');
    expect(points(a.weighted)).toBe('3.50');
    expect(a.credits).toBe(2.5);
  });
  it('gives no boost on a D or F, and counts an F', () => {
    const a = of(course('D', '1', 'AP/Dual Enrollment'), course('F', '1', 'Honors'));
    expect(a.weighted).toBe(0.5);
    expect(a.unweighted).toBe(0.5);
  });
  it('skips courses without a grade or credits', () => {
    expect(of(course(''), course('A', ''), course('A', '0'), course('A', 'x'))).toEqual({ weighted: null, unweighted: null, credits: 0 });
    expect(points(null)).toBe('—');
    expect(points(3.125)).toBe('3.13');
  });
  it('is cumulative across semesters, not an average of averages', () => {
    const gpa = parseGpa({ semesters: [{ id: '1', courses: [course('A', '3')] }, { id: '2', courses: [course('C', '1')] }] });
    expect(cumulative(gpa).unweighted).toBe(3.5);
  });
});

describe('saved data', () => {
  it('starts with one semester and the standard scale', () => {
    const gpa = parseGpa(null);
    expect(gpa.semesters).toHaveLength(1);
    expect(gpa.scale).toEqual(DEFAULT_SCALE);
    expect(gpa.selected).toBe(gpa.semesters[0]!.id);
  });
  it('drops damaged parts and keeps the rest', () => {
    const gpa = parseGpa({ semesters: [null, { name: 5, courses: ['x', { grade: 'B', level: 'Nope' }] }], scale: [{ letter: '', points: 4, from: 90 }], boosts: { Honors: -1, Regular: 0.25 } });
    expect(gpa.semesters).toHaveLength(1);
    expect(gpa.semesters[0]!.courses).toMatchObject([{ grade: 'B', level: 'Regular' }]);
    expect(gpa.scale).toEqual(DEFAULT_SCALE);
    expect(gpa.boosts).toEqual({ ...DEFAULT_BOOSTS, Regular: 0.25 });
  });
  it('adds and removes courses and semesters', () => {
    let gpa = parseGpa(null);
    gpa = addCourse(gpa);
    expect(gpa.semesters[0]!.courses).toHaveLength(2);
    gpa = removeCourse(gpa, gpa.semesters[0]!.courses[0]!.id);
    expect(gpa.semesters[0]!.courses).toHaveLength(1);
    gpa = removeSemester(addSemester(gpa));
    expect(gpa.semesters).toHaveLength(1);
    expect(removeSemester(gpa).semesters).toHaveLength(1);
  });
});
