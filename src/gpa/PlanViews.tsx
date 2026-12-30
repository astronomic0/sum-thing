import { usePersisted } from '../lib/usePersisted';
import { Digits } from '../ui/Digits';
import { cumulative, points, type Gpa } from './model';
import { ceiling, finalScore, letterFor, needed, numberIn, parseTools, roundUp, type Tools } from './plan';

const useTools = () => usePersisted('tools', parseTools);

const Answer = ({ value, label }: { value: string; label: string }) => (
  <div className="answer">
    <output className="score">
      <span className="sr">{value}</span>
      <span aria-hidden="true">
        <Digits text={value} />
      </span>
    </output>
    <p className="sub" role="status">
      {label}
    </p>
  </div>
);

function Box({ label, value, max, save }: { label: string; value: string; max: number; save: (text: string) => void }) {
  return (
    <label className="ask">
      {label}
      <input className="field" inputMode="decimal" maxLength={8} aria-invalid={value.trim() !== '' && numberIn(value, max) === null} value={value} onChange={(e) => save(e.target.value)} />
    </label>
  );
}

export function TargetView({ gpa }: { gpa: Gpa }) {
  const [tools, setTools] = useTools();
  const set = (change: Partial<Tools>) => setTools((t) => ({ ...t, ...change }));
  const all = cumulative(gpa);
  const have = { gpa: tools.weighted ? all.weighted : all.unweighted, credits: all.credits };
  const max = ceiling(gpa.scale, gpa.boosts, tools.weighted);
  const target = numberIn(tools.target, 20);
  const remaining = numberIn(tools.remaining, 1000);
  const need = target !== null && remaining ? needed(have, target, remaining, max) : null;

  let value = '—';
  let label = 'Enter a target and the credits you have left.';
  if (need?.kind === 'need') {
    value = roundUp(need.average, 2).toFixed(2);
    label = `Average needed over ${remaining} more ${remaining === 1 ? 'credit' : 'credits'}`;
  } else if (need?.kind === 'secured') {
    value = '✓';
    label = 'You already have it, whatever you get.';
  } else if (need?.kind === 'impossible') {
    label = `Not possible: it takes ${roundUp(need.average, 2).toFixed(2)} and the most is ${points(max)}. Your best finish is ${points(need.best)}.`;
  }

  return (
    <>
      <Answer value={value} label={label} />
      <Box label="Target GPA" value={tools.target} max={20} save={(target) => set({ target })} />
      <Box label="Credits left to take" value={tools.remaining} max={1000} save={(remaining) => set({ remaining })} />
      <div className="chips" role="group" aria-label="Which GPA">
        {[false, true].map((weighted) => (
          <button key={String(weighted)} className={tools.weighted === weighted ? 'chip active' : 'chip'} aria-pressed={tools.weighted === weighted} onClick={() => set({ weighted })}>
            {weighted ? 'Weighted' : 'Unweighted'}
          </button>
        ))}
      </div>
      <p className="sub">
        Now {points(have.gpa)} over {have.credits} {have.credits === 1 ? 'credit' : 'credits'}
      </p>
    </>
  );
}

export function FinalView({ gpa }: { gpa: Gpa }) {
  const [tools, setTools] = useTools();
  const set = (change: Partial<Tools>) => setTools((t) => ({ ...t, ...change }));
  const current = numberIn(tools.current, 200);
  const weight = numberIn(tools.weight, 100);
  const goal = numberIn(tools.goal, 200);
  const score = current !== null && weight && goal !== null ? finalScore(current, weight, goal) : null;

  let value = '—';
  let label = 'Enter your grade now, what the final counts for, and the grade you want.';
  if (score !== null) {
    if (score <= 1e-9) {
      value = '✓';
      label = 'You already have it, even with a zero on the final.';
    } else {
      const up = roundUp(score, 1);
      value = `${up}%`;
      const letter = letterFor(up, gpa.scale);
      label = up > 100 ? 'Not possible without extra credit: the final would need more than 100%.' : `Needed on the final${letter ? ` (${letter})` : ''}`;
    }
  }

  return (
    <>
      <Answer value={value} label={label} />
      <Box label="Grade now (%)" value={tools.current} max={200} save={(current) => set({ current })} />
      <Box label="Final is worth (%)" value={tools.weight} max={100} save={(weight) => set({ weight })} />
      <Box label="Grade you want (%)" value={tools.goal} max={200} save={(goal) => set({ goal })} />
    </>
  );
}
