import { useState } from 'react';
import { sounds } from '../lib/sound';
import { usePersisted } from '../lib/usePersisted';
import { Digits } from '../ui/Digits';
import { Confirm } from './Confirm';
import {
  addCourse, addSemester, average, creditsOf, cumulative, current, editCourse, gradeFor, LEVELS, parseGpa, points, removeCourse, removeSemester, renameSemester,
  type Level,
} from './model';
import { ScaleSheet } from './ScaleSheet';

export function GpaView() {
  const [gpa, setGpa] = usePersisted('gpa', parseGpa);
  const [scaleOpen, setScaleOpen] = useState(false);
  const semester = current(gpa);
  const all = cumulative(gpa);
  const term = average(semester.courses, gpa.scale, gpa.boosts);
  const tap = (next: Parameters<typeof setGpa>[0]) => {
    setGpa(next);
    sounds.tap();
  };

  const hero = (label: string, value: number | null) => (
    <figure>
      <output className="score" aria-label={`Cumulative ${label.toLowerCase()} GPA ${points(value)}`}>
        <span aria-hidden="true">
          <Digits text={points(value)} />
        </span>
      </output>
      <figcaption>{label}</figcaption>
    </figure>
  );

  return (
    <div className="gpa">
      <div className="scores">
        {hero('Weighted', all.weighted)}
        {hero('Unweighted', all.unweighted)}
      </div>
      <p className="sub">
        {all.credits ? `Cumulative, ${all.credits} ${all.credits === 1 ? 'credit' : 'credits'}` : 'Add a grade to see your GPA.'}
      </p>
      <div className="chips" role="group" aria-label="Semester">
        {gpa.semesters.map((s) => (
          <button key={s.id} className={s.id === semester.id ? 'chip active' : 'chip'} aria-pressed={s.id === semester.id} onClick={() => tap((g) => ({ ...g, selected: s.id }))}>
            {s.name}
          </button>
        ))}
        <button className="chip" onClick={() => tap(addSemester)}>
          + Semester
        </button>
      </div>
      <div className="term">
        <input className="term-name" aria-label="Semester name" maxLength={40} value={semester.name} onChange={(e) => setGpa((g) => renameSemester(g, e.target.value))} />
        <span>
          {points(term.weighted)} weighted · {points(term.unweighted)} unweighted
        </span>
      </div>
      <ul className="courses">
        {semester.courses.map((course, i) => {
          const number = `course ${i + 1}`;
          const set = (change: Parameters<typeof editCourse>[2]) => setGpa((g) => editCourse(g, course.id, change));
          const badGrade = course.grade.trim() !== '' && !gradeFor(course.grade, gpa.scale);
          const badCredits = course.credits.trim() !== '' && creditsOf(course.credits) === null;
          return (
            <li key={course.id}>
              <input className="field course-name" aria-label={`Name of ${number}`} placeholder="Course" maxLength={60} value={course.name} onChange={(e) => set({ name: e.target.value })} />
              <input
                className="field"
                aria-label={`Grade for ${number}: a letter or a percentage`}
                aria-invalid={badGrade}
                placeholder="Grade"
                maxLength={8}
                autoCapitalize="characters"
                value={course.grade}
                onChange={(e) => set({ grade: e.target.value })}
              />
              <input className="field" aria-label={`Credits for ${number}`} aria-invalid={badCredits} placeholder="Credits" inputMode="decimal" maxLength={6} value={course.credits} onChange={(e) => set({ credits: e.target.value })} />
              <select className="field" aria-label={`Level of ${number}`} value={course.level} onChange={(e) => set({ level: e.target.value as Level })}>
                {LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              {course.name || course.grade ? (
                <Confirm className="drop" label={`Remove ${number}`} sure="Sure?" onConfirm={() => tap((g) => removeCourse(g, course.id))}>
                  ×
                </Confirm>
              ) : (
                <button className="drop" aria-label={`Remove ${number}`} onClick={() => tap((g) => removeCourse(g, course.id))}>
                  ×
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="chips">
        <button className="chip" onClick={() => tap(addCourse)}>
          + Course
        </button>
        <button className="chip" onClick={() => { setScaleOpen(true); sounds.tap(); }}>
          Grade scale
        </button>
        <Confirm key={semester.id} className="chip" label="Delete this semester" sure="Click again to delete" onConfirm={() => tap(removeSemester)}>
          Delete semester
        </Confirm>
      </div>
      {scaleOpen && <ScaleSheet gpa={gpa} setGpa={setGpa} onClose={() => setScaleOpen(false)} />}
    </div>
  );
}
