import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Step } from '../content/types';
import { GRADED_STEPS, MIC_STEPS } from '../content/types';
import { sfx } from '../audio/engine';
import type { StepResult } from '../state/progress';
import {
  Choice, FretTap, Order, PlayChord, PlayNote, PlaySeq, Rhythm, Tune, type Outcome,
} from '../components/Exercises';
import { ChecklistView, ExplainView, MistakesView, PracticeCard } from '../components/Teach';
import { Check, Close, Cross } from '../components/Icons';

export interface PlayStep { step: Step; key: string }
export type Mode = 'lesson' | 'test' | 'practice';

interface Props {
  mode: Mode;
  steps: PlayStep[];
  paint: string;
  onExit: () => void;
  /** Called once when the last step is cleared. Render the summary from the returned node. */
  onFinish: (results: StepResult[], seconds: number) => void;
}

const PRAISE = ['Nice.', 'That’s it.', 'Locked in.', 'Clean.', 'Spot on.', 'Sounding good.'];
const EX: Record<Step['t'], (p: any) => any> = {
  explain: ({ step }: any) => <ExplainView step={step} />,
  mistakes: ({ step }: any) => <MistakesView step={step} />,
  practice: ({ step }: any) => <PracticeCard item={step} />,
  checklist: ({ step, stepKey }: any) => <ChecklistView step={step} stepKey={stepKey} />,
  choice: Choice, fret: FretTap, order: Order,
  'play-note': PlayNote, 'play-chord': PlayChord, 'play-seq': PlaySeq, rhythm: Rhythm, tune: Tune,
};
/** Steps that just teach: Continue is always available. */
const READING: Step['t'][] = ['explain', 'mistakes', 'practice', 'checklist'];

export function Player({ mode, steps, paint, onExit, onFinish }: Props) {
  const [queue, setQueue] = useState<PlayStep[]>(steps);
  const [pos, setPos] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [check, setCheckState] = useState<(() => Outcome) | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const results = useRef(new Map<string, StepResult>());
  const started = useRef(performance.now());
  const cur = queue[pos];
  const graded = GRADED_STEPS.includes(cur.step.t);
  const isMic = MIC_STEPS.includes(cur.step.t) && cur.step.t !== 'tune';
  const autoResolves = isMic || cur.step.t === 'rhythm';
  const praise = useMemo(() => PRAISE[Math.floor(Math.random() * PRAISE.length)], [pos]);

  const setCheck = (fn: (() => Outcome) | null) => setCheckState(() => fn);

  const record = (o: Outcome) => {
    if (!graded || results.current.has(cur.key)) return;
    results.current.set(cur.key, {
      correct: o.correct, manual: mode === 'test' ? o.manual : undefined, ref: cur.step.ref, key: cur.key,
    });
  };

  const resolve = (o: Outcome) => {
    if (outcome) return;
    record(o);
    setOutcome(o);
    sfx(o.correct ? 'correct' : 'wrong');
    // Duolingo-style: missed questions come back at the end of a lesson.
    if (!o.correct && mode !== 'test') setQueue((q) => [...q, { ...cur, key: cur.key }]);
  };

  const next = () => {
    if (pos + 1 >= queue.length) {
      onFinish([...results.current.values()], Math.round((performance.now() - started.current) / 1000));
      return;
    }
    setPos(pos + 1);
    setOutcome(null);
    setCheckState(null);
  };

  const primary = () => {
    if (READING.includes(cur.step.t) || cur.step.t === 'tune') { next(); return; }
    if (outcome) { next(); return; }
    if (check) resolve(check());
  };

  const skip = () => {
    if (mode === 'test') resolve({ correct: false, answer: 'Skipped' });
    else next();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !confirmExit) { e.preventDefault(); primary(); }
      if (e.key === 'Escape') setConfirmExit((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const Ex = EX[cur.step.t];
  const done = !!outcome;
  const pct = ((pos + (outcome || READING.includes(cur.step.t) ? 1 : 0)) / queue.length) * 100;
  const footClass = outcome ? (outcome.correct ? 'right' : 'wrong') : '';
  const why = 'why' in cur.step ? cur.step.why : undefined;

  let primaryLabel = 'Check';
  let primaryDisabled = !check;
  if (READING.includes(cur.step.t)) { primaryLabel = cur.step.t === 'practice' ? 'Next' : 'Continue'; primaryDisabled = false; }
  else if (cur.step.t === 'tune') { primaryLabel = 'I’m in tune'; primaryDisabled = false; }
  else if (outcome) { primaryLabel = 'Continue'; primaryDisabled = false; }
  else if (autoResolves) { primaryLabel = isMic ? 'Listening…' : 'Waiting…'; primaryDisabled = true; }

  return (
    <div class={`player paint-${paint}`}>
      <header class="player-head">
        <button class="iconbtn" type="button" aria-label="Quit" onClick={() => setConfirmExit(true)}><Close /></button>
        <div class="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><i style={{ width: `${pct}%` }} /></div>
        <span class="step-count">{Math.min(pos + 1, queue.length)} / {queue.length}</span>
      </header>

      <main class="player-body" key={`${pos}`}>
        <Ex step={cur.step} stepKey={cur.key} done={done} outcome={outcome ?? undefined} setCheck={setCheck} resolve={resolve} />
      </main>

      <footer class={`foot ${footClass}`}>
        <div class="foot-inner">
          {outcome ? (
            <div class="verdict" role="status">
              <span class="badge">{outcome.correct ? <Check /> : <Cross />}</span>
              <div>
                <h3>{outcome.correct ? (outcome.manual ? 'Marked as played' : praise) : 'Not quite'}</h3>
                {!outcome.correct && outcome.answer && <p><strong>Answer:</strong> {outcome.answer}</p>}
                {why && <p>{why}</p>}
                {!outcome.correct && mode !== 'test' && <p>This one comes back at the end.</p>}
              </div>
            </div>
          ) : isMic ? (
            <button class="btn ghost" type="button" onClick={() => resolve({ correct: true, manual: true })}>
              I played it
            </button>
          ) : graded ? (
            <button class="btn ghost" type="button" onClick={skip}>Skip</button>
          ) : <span />}
          <button class={`btn ${outcome ? (outcome.correct ? 'good' : 'bad') : ''}`} type="button" disabled={primaryDisabled} onClick={primary}>
            {primaryLabel}
          </button>
        </div>
      </footer>

      {confirmExit && (
        <div role="dialog" aria-modal="true" aria-labelledby="quit-title"
          style={{ position: 'fixed', inset: 0, background: 'rgba(30,44,58,.55)', display: 'grid', placeItems: 'end center', zIndex: 50 }}
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmExit(false); }}>
          <div class="panel" style={{ width: 'min(520px, 100%)', borderRadius: '24px 24px 0 0', padding: '28px 24px 32px', display: 'grid', gap: '14px', textAlign: 'center' }}>
            <h2 id="quit-title">Leave this {mode === 'test' ? 'checkpoint' : 'lesson'}?</h2>
            <p class="muted">Your progress in this {mode === 'test' ? 'checkpoint' : 'lesson'} won’t be saved.</p>
            <button class="btn wide" type="button" onClick={() => setConfirmExit(false)}>Keep playing</button>
            <button class="btn ghost wide" type="button" onClick={onExit}>Leave</button>
          </div>
        </div>
      )}
    </div>
  );
}
