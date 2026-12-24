// A lesson as a reference page: everything it teaches, its practice timers and the move-on checklist,
// without the quizzes. Reached from the course map once a lesson is done.
import { findAnyLesson, findLesson } from '../content';
import { TEACHING_STEPS } from '../content/types';
import { ChecklistView, ExplainView, MistakesView, PracticeCard } from '../components/Teach';
import { lessonNumber } from './Learn';
import { useProgress } from '../state/store';
import { Play } from '../components/Icons';

export function Notes({ id }: { id: string }) {
  const any = findAnyLesson(id);
  const p = useProgress();
  if (!any) return <p>That lesson doesn’t exist. <a href="#/">Back to the course</a></p>;
  const ref = findLesson(id);
  const { lesson } = any;
  const checks = lesson.steps.filter((s) => !TEACHING_STEPS.includes(s.t) && s.t !== 'tune').length;
  const done = !!p.lessons[id];
  return (
    <div class={`notes paint-${any.paint}`}>
      <a class="link back" href={`#${any.home}`}>{any.homeLabel}</a>
      <header class="notes-head">
        <span class="lvl">{ref ? `Lesson ${lessonNumber(ref)}, ${ref.unit.title}` : 'Genre lesson'}</span>
        <h1>{lesson.title}</h1>
        <p class="muted">{lesson.summary}</p>
        {lesson.goal && <p class="goal-box"><strong>Goal:</strong> {lesson.goal}</p>}
        <a class="btn" href={`#/lesson/${id}`} style={{ justifySelf: 'start' }}><Play width={18} /> {done ? 'Practise the lesson again' : 'Start the lesson'}</a>
        {checks > 0 && <p class="muted" style={{ fontSize: '15px', margin: 0 }}>The full lesson also has {checks} quick {checks === 1 ? 'check' : 'checks'} of what you learned.</p>}
      </header>
      {lesson.steps.map((step, i) => {
        const key = `${id}#${i}`;
        if (step.t === 'explain') return <ExplainView key={key} step={step} />;
        if (step.t === 'mistakes') return <MistakesView key={key} step={step} />;
        if (step.t === 'practice') return <PracticeCard key={key} item={step} heading="h3" />;
        if (step.t === 'checklist') return <ChecklistView key={key} step={step} stepKey={key} />;
        return null;
      })}
    </div>
  );
}
