import { useEffect } from 'preact/hooks';
import { ALL_LESSONS, STAGES, type LessonRef } from '../content';
import type { Stage } from '../content/types';
import { currentLesson, lessonStatus, stageUnlocked, testStatus, type NodeStatus, type Progress, PASS_MARK } from '../state/progress';
import { useProgress } from '../state/store';
import { Check, Lock, Play, Trophy } from '../components/Icons';

/** Module numbers run 1, 2, 3… across all stages. */
const moduleNumber = (() => {
  const map = new Map<string, number>();
  let n = 0;
  for (const s of STAGES) for (const u of s.units) map.set(u.id, ++n);
  return (unitId: string) => map.get(unitId) ?? 0;
})();
export const lessonNumber = (ref: LessonRef) => `${moduleNumber(ref.unit.id)}.${ref.unit.lessons.indexOf(ref.lesson) + 1}`;

export function Learn() {
  const p = useProgress();
  const cur = currentLesson(p);
  useEffect(() => {
    document.querySelector('.lesson-row.current')?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
  }, []);
  const total = ALL_LESSONS.length;
  const done = ALL_LESSONS.filter((r) => p.lessons[r.lesson.id]).length;
  return (
    <div>
      <header class="course-head">
        <h1>Your course</h1>
        <p>{done} of {total} lessons done. Work through them in order: each one teaches a single skill, gives you timed practice, and tells you when you are ready to move on.</p>
      </header>
      {cur && <Resume ref={cur} />}
      {STAGES.map((stage, si) => <StageBlock key={stage.id} stage={stage} si={si} p={p} />)}
      <a class="extras-card" href="#/genres">
        <div>
          <strong>Genre courses: blues, atmospheric rock, Bollywood</strong>
          <p>Short style courses you can dip into alongside the main course.</p>
        </div>
        <span class="btn small amber">Explore</span>
      </a>
    </div>
  );
}

function Resume({ ref: r }: { ref: LessonRef }) {
  const started = Object.keys(useProgress().lessons).length > 0;
  return (
    <section class={`resume paint-${r.stage.paint}`} aria-label="Next lesson">
      <div class="eyebrow">{started ? 'Up next' : 'Start here'}: lesson {lessonNumber(r)}, about {r.lesson.minutes ?? 8} minutes</div>
      <h2>{r.lesson.title}</h2>
      {r.lesson.goal && <p>{r.lesson.goal}</p>}
      <a class="btn" href={`#/lesson/${r.lesson.id}`}><Play width={18} /> {started ? 'Continue' : 'Start lesson'}</a>
    </section>
  );
}

function StageBlock({ stage, si, p }: { stage: Stage; si: number; p: Progress }) {
  const unlocked = stageUnlocked(p, stage);
  const refs = ALL_LESSONS.filter((r) => r.stage === stage);
  const done = refs.filter((r) => p.lessons[r.lesson.id]).length;
  return (
    <section class={`stage paint-${stage.paint} ${unlocked ? '' : 'locked'}`} aria-labelledby={`stage-${stage.id}`}>
      <div class="stage-head">
        <div class="lvl">Stage {si + 1}: {stage.level}</div>
        <h2 id={`stage-${stage.id}`}>{stage.title}</h2>
        <span class="count">{unlocked ? `${done} / ${refs.length}` : <><Lock width={14} height={14} /> Locked</>}</span>
        <p>{stage.blurb}</p>
      </div>
      {stage.units.map((unit) => (
        <div class="module" key={unit.id}>
          <div class="module-head">
            <span class="mnum">Module {moduleNumber(unit.id)}</span>
            <h3>{unit.title}</h3>
            {unit.goal && <p>{unit.goal}</p>}
          </div>
          <ol class="lessons">
            {unit.lessons.map((lesson) => {
              const ref = refs.find((r) => r.lesson === lesson)!;
              return <li key={lesson.id}><LessonRow r={ref} status={lessonStatus(p, ref)} /></li>;
            })}
          </ol>
        </div>
      ))}
      <CheckpointRow stage={stage} si={si} p={p} />
    </section>
  );
}

function LessonRow({ r, status }: { r: LessonRef; status: NodeStatus }) {
  const n = lessonNumber(r);
  const inner = (
    <>
      <span class="num" aria-hidden="true">{status === 'done' ? <Check /> : status === 'locked' ? <Lock /> : n}</span>
      <span class="t">
        <strong>{status === 'done' || status === 'locked' ? `${n}  ${r.lesson.title}` : r.lesson.title}</strong>
        <span>{r.lesson.summary} <em class="mins">{r.lesson.minutes ?? 8} min</em></span>
      </span>
      <span class="go">{status === 'current' ? <><Play /> Start</> : status === 'done' ? 'Notes' : status === 'open' ? 'Open' : ''}</span>
    </>
  );
  const label = `Lesson ${n}: ${r.lesson.title}${status === 'done' ? ', done' : status === 'locked' ? ', locked' : ''}`;
  if (status === 'locked') return <div class="lesson-row locked" aria-label={label}>{inner}</div>;
  const href = status === 'done' ? `#/notes/${r.lesson.id}` : `#/lesson/${r.lesson.id}`;
  return <a class={`lesson-row ${status}`} href={href} aria-label={label}>{inner}</a>;
}

function CheckpointRow({ stage, si, p }: { stage: Stage; si: number; p: Progress }) {
  const ts = testStatus(p, stage);
  const best = p.tests[stage.id]?.best;
  const next = STAGES[si + 1];
  const text = ts === 'passed' ? `Passed with ${Math.round((best ?? 0) * 100)}%.`
    : ts === 'ready' ? `Score ${PASS_MARK * 100}% to ${next ? `unlock ${next.level}` : 'finish the course'}.`
    : ts === 'early' ? 'Already know this stage? Test out early.'
    : 'Pass the previous checkpoint first.';
  const inner = (
    <>
      <span class="num" aria-hidden="true">{ts === 'passed' ? <Check /> : ts === 'locked' ? <Lock /> : <Trophy />}</span>
      <span><strong>{stage.level} checkpoint</strong><span>{text}</span></span>
      {ts !== 'locked' && <span class={`btn small ${ts === 'ready' ? 'amber' : 'ghost'}`}>{ts === 'passed' ? 'Retake' : ts === 'ready' ? 'Take it' : 'Test out'}</span>}
    </>
  );
  return ts === 'locked'
    ? <div class="checkpoint">{inner}</div>
    : <a class={`checkpoint ${ts}`} href={`#/test/${stage.id}`}>{inner}</a>;
}
