import { useMemo, useState } from 'preact/hooks';
import { EVERY_LESSON, STAGES, findAnyLesson, findStage, findUnit } from '../content';
import { GRADED_STEPS } from '../content/types';
import {
  completeLesson, completePractice, completeTest, lessonXp, scoreResults, streak, PASS_MARK, stageUnlocked,
} from '../state/progress';
import { getProgress, setProgress, useProgress } from '../state/store';
import { sfx } from '../audio/engine';
import { navigate } from '../router';
import { Player, type PlayStep } from './Player';
import { Check, Flame, Trophy } from '../components/Icons';

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// ---------- Lesson ----------
export function LessonScreen({ id }: { id: string }) {
  const ref = findAnyLesson(id);
  const [summary, setSummary] = useState<{ acc: number; xp: number; seconds: number } | null>(null);
  if (!ref) return <NotFound />;
  const steps: PlayStep[] = ref.lesson.steps.map((step, i) => ({ step, key: `${id}#${i}` }));
  if (summary) {
    const nextId = ref.nextId;
    const p = getProgress();
    const ci = ref.lesson.steps.findIndex((s) => s.t === 'checklist');
    const list = ci >= 0 ? ref.lesson.steps[ci] : undefined;
    const ticked = ci >= 0 ? (p.checks[`${id}#${ci}`] ?? []).length : 0;
    const total = list && list.t === 'checklist' ? list.items.length : 0;
    const note = total && ticked < total
      ? `You ticked ${ticked} of ${total} move-on goals. Keep practising the rest with the timers in the lesson notes — you can carry on meanwhile.`
      : summary.acc < 1 ? 'Questions you missed are added to your Practice review.' : 'Every goal ticked. Nice work.';
    return (
      <Summary title="Lesson complete" big={ref.lesson.title} paint={ref.paint}
        tiles={[[`+${summary.xp}`, 'XP'], [total ? `${ticked}/${total}` : `${Math.round(summary.acc * 100)}%`, total ? 'Goals ticked' : 'Accuracy'], [fmtTime(summary.seconds), 'Time']]}
        note={note}
        primary={nextId ? ['Next lesson', () => navigate(`/lesson/${nextId}`)] : ['Continue', () => navigate(ref.home)]}
        secondary={['Lesson notes', () => navigate(`/notes/${id}`)]} tertiary={[ref.homeLabel, () => navigate(ref.home)]} />
    );
  }
  return (
    <Player key={id} mode="lesson" steps={steps} paint={ref.paint} onExit={() => navigate(ref.home)}
      onFinish={(results, seconds) => {
        setProgress(completeLesson(getProgress(), id, results, seconds));
        sfx('complete');
        const acc = scoreResults(results);
        setSummary({ acc, xp: lessonXp(acc), seconds });
      }} />
  );
}

// ---------- Checkpoint ----------
export function TestScreen({ stageId }: { stageId: string }) {
  const stage = findStage(stageId);
  const p = useProgress();
  const [out, setOut] = useState<{ score: number; passed: boolean; weak: string[] } | null>(null);
  if (!stage) return <NotFound />;
  if (!stageUnlocked(p, stage)) { navigate('/'); return null; }
  const steps: PlayStep[] = stage.test.map((step, i) => ({ step, key: `${stageId}-test#${i}` }));
  if (out) {
    const next = STAGES[STAGES.indexOf(stage) + 1];
    const weakUnits = out.weak.map(findUnit).filter(Boolean);
    if (out.passed) {
      return (
        <Summary title={`${stage.level} checkpoint passed`} big={next ? `${next.level} unlocked` : 'Course complete'} paint={next?.paint ?? stage.paint}
          icon="trophy" tiles={[[`${Math.round(out.score * 100)}%`, 'Score'], ['+30', 'XP'], [`${STAGES.indexOf(stage) + 1} of ${STAGES.length}`, 'Stages']]}
          note={next ? `Next up: ${next.title.toLowerCase()} — ${next.blurb.toLowerCase()}` : 'You have worked through every lesson. Keep practising your weak spots.'}
          primary={['Continue', () => navigate('/')]} />
      );
    }
    return (
      <Summary title="Not this time" big={`${Math.round(out.score * 100)}%`} paint={stage.paint}
        tiles={[[`${PASS_MARK * 100}%`, 'Needed'], [`${Math.round(out.score * 100)}%`, 'You scored'], ['+5', 'XP']]}
        note={weakUnits.length ? `Go back over: ${weakUnits.map((u) => u!.title).join(', ')}. Then try again — there’s no limit on attempts.` : 'Try again whenever you’re ready. There’s no limit on attempts.'}
        primary={['Try again', () => setOut(null)]}
        secondary={['Back to the course', () => navigate('/')]} />
    );
  }
  return (
    <Player key={stageId + String(p.tests[stageId]?.attempts ?? 0)} mode="test" steps={steps} paint={stage.paint} onExit={() => navigate('/')}
      onFinish={(results, seconds) => {
        const r = completeTest(getProgress(), stageId, results, seconds);
        setProgress(r.progress);
        sfx(r.passed ? 'complete' : 'wrong');
        setOut(r);
      }} />
  );
}

// ---------- Practice: resurface weak steps, then recent material ----------
export function buildPractice(): PlayStep[] {
  const p = getProgress();
  const lookup = (key: string) => {
    const [lid, idx] = key.split('#');
    const step = EVERY_LESSON.find((l) => l.id === lid)?.steps[Number(idx)];
    return step ? { step, key } : null;
  };
  const weak = Object.entries(p.weak).sort((a, b) => b[1] - a[1]).map(([k]) => lookup(k)).filter(Boolean) as PlayStep[];
  const done = EVERY_LESSON.filter((l) => p.lessons[l.id]).slice(-4);
  const pool = done.flatMap((l) => l.steps.map((step, i) => ({ step, key: `${l.id}#${i}` })))
    .filter((s) => GRADED_STEPS.includes(s.step.t) && !p.weak[s.key]);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return [...weak.slice(0, 6), ...pool].slice(0, 8);
}

export function PracticeScreen() {
  const steps = useMemo(buildPractice, []);
  const [summary, setSummary] = useState<{ acc: number; seconds: number } | null>(null);
  if (!steps.length) {
    return (
      <Summary title="Nothing to review yet" big="Finish a lesson first" paint="blue"
        note="Practice mixes in questions you missed and material from your recent lessons."
        primary={['Go to the course', () => navigate('/')]} />
    );
  }
  if (summary) {
    return (
      <Summary title="Practice complete" big="Sharper already" paint="green"
        tiles={[['+10', 'XP'], [`${Math.round(summary.acc * 100)}%`, 'Accuracy'], [fmtTime(summary.seconds), 'Time']]}
        primary={['Done', () => navigate('/')]} secondary={['Practise again', () => location.reload()]} />
    );
  }
  return (
    <Player mode="practice" steps={steps} paint="green" onExit={() => navigate('/')}
      onFinish={(results, seconds) => {
        setProgress((p) => completePractice(p, results, seconds));
        sfx('complete');
        setSummary({ acc: scoreResults(results), seconds });
      }} />
  );
}

// ---------- Shared summary ----------
function Summary({ title, big, tiles, note, primary, secondary, tertiary, paint, icon = 'star' }: {
  title: string; big: string; tiles?: [string, string][]; note?: string; paint: string; icon?: 'star' | 'trophy';
  primary: [string, () => void]; secondary?: [string, () => void]; tertiary?: [string, () => void];
}) {
  const p = useProgress();
  const s = streak(p);
  const Icon = icon === 'trophy' ? Trophy : Check;
  return (
    <div class={`results paint-${paint}`}>
      <div class="result-icon"><Icon /></div>
      <div>
        <p class="eyebrow">{title}</p>
        <div class="big">{big}</div>
      </div>
      {tiles && <div class="tiles">{tiles.map(([b, l]) => <div key={l}><b>{b}</b><small>{l}</small></div>)}</div>}
      {note && <p class="muted" style={{ maxWidth: '46ch', margin: 0 }}>{note}</p>}
      {s > 0 && <p class="stat streak" style={{ margin: 0 }}><Flame /> {s} day streak</p>}
      <div class="actions">
        <button class="btn wide" type="button" onClick={primary[1]} autofocus>{primary[0]}</button>
        {secondary && <button class="btn ghost wide" type="button" onClick={secondary[1]}>{secondary[0]}</button>}
        {tertiary && <button class="link" type="button" onClick={tertiary[1]}>{tertiary[0]}</button>}
      </div>
    </div>
  );
}

function NotFound() {
  return <Summary title="Not found" big="That lesson doesn’t exist" paint="blue" primary={['Go to the course', () => navigate('/')]} />;
}
