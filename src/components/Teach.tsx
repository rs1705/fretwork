// Teaching steps: explanations with numbered how-to steps, common mistakes, timed practice and the
// "ready to move on" checklist. Practice and checklist also work outside the lesson player.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { PracticeItem, Step } from '../content/types';
import { Metronome, audio, sfx } from '../audio/engine';
import { addPracticeTime, bestResult, logResult, setChecks } from '../state/progress';
import { getProgress, setProgress, useProgress } from '../state/store';
import { ListenButton, Visual } from './Visual';
import { Check, Pause, Play } from './Icons';

/** Inline **bold**, *italic* and paragraphs. */
export function Rich({ text }: { text: string }) {
  return (
    <div class="body">
      {text.split('\n\n').map((para, i) => (
        <p key={i}>{para.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, j) =>
          part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong>
            : part.startsWith('*') && part.length > 2 ? <em key={j}>{part.slice(1, -1)}</em> : part)}</p>
      ))}
    </div>
  );
}
const inline = (t: string) => t.split(/(\*\*[^*]+\*\*)/).map((part, j) => (part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part));

export function HowList({ steps }: { steps: string[] }) {
  return (
    <ol class="how">
      {steps.map((s, i) => <li key={i}><span class="n" aria-hidden="true">{i + 1}</span><span>{inline(s)}</span></li>)}
    </ol>
  );
}

export function ExplainView({ step }: { step: Extract<Step, { t: 'explain' }> }) {
  return (
    <article class="explain">
      <h2>{step.title}</h2>
      <Rich text={step.body} />
      {step.visual && <figure class="visual"><Visual v={step.visual} />{step.caption && <figcaption>{step.caption}</figcaption>}</figure>}
      {step.how && <HowList steps={step.how} />}
      {step.sound && <div class="sound-row"><ListenButton sound={step.sound} label="Hear it" /></div>}
    </article>
  );
}

export function MistakesView({ step }: { step: Extract<Step, { t: 'mistakes' }> }) {
  return (
    <article class="explain">
      <h2>{step.title ?? 'Common problems and fixes'}</h2>
      {step.visual && <figure class="visual"><Visual v={step.visual} /></figure>}
      <ul class="mistakes">
        {step.items.map((m, i) => (
          <li key={i}>
            <p class="problem">{inline(m.problem)}</p>
            <p class="fix"><span>Fix</span>{inline(m.fix)}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s) % 60)).padStart(2, '0')}`;

/** A practice timer with an optional metronome and a place to record the result. */
export function PracticeCard({ item, heading = 'h2' }: { item: PracticeItem; heading?: 'h2' | 'h3' }) {
  const p = useProgress();
  const [left, setLeft] = useState(item.seconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bpm, setBpm] = useState(item.bpm ?? 60);
  const [click, setClick] = useState(!!item.bpm);
  const [beat, setBeat] = useState(-1);
  const [value, setValue] = useState<number>(() => (item.log ? p.logs[item.log.id]?.at(-1)?.v ?? 0 : 0));
  const [saved, setSaved] = useState(false);
  const metro = useRef<Metronome | undefined>(undefined);
  const lastTick = useRef(0);
  const spent = useRef(0);

  const stopClick = () => { metro.current?.stop(); setBeat(-1); };
  const flushTime = () => {
    if (spent.current >= 1) { setProgress((q) => addPracticeTime(q, Math.round(spent.current))); spent.current = 0; }
  };
  useEffect(() => () => { stopClick(); flushTime(); }, []);

  useEffect(() => {
    if (!running) return;
    lastTick.current = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTick.current) / 1000;
      lastTick.current = now;
      spent.current += dt;
      setLeft((l) => {
        const n = l - dt;
        if (n <= 0) {
          setRunning(false);
          setFinished(true);
          stopClick();
          sfx('complete');
          flushTime();
          return 0;
        }
        return n;
      });
    }, 200);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running || !click) { stopClick(); return; }
    audio();
    const m = (metro.current ??= new Metronome());
    m.onBeat = (b) => setBeat(b % 4);
    m.start(bpm);
    return () => m.stop();
  }, [running, click]);
  useEffect(() => { if (metro.current) metro.current.bpm = bpm; }, [bpm]);

  const toggle = () => {
    if (finished) { setLeft(item.seconds); setFinished(false); setSaved(false); }
    if (running) flushTime();
    setRunning(!running);
  };
  const reset = () => { setRunning(false); setFinished(false); setLeft(item.seconds); stopClick(); flushTime(); };

  const H = heading;
  const pct = 1 - left / item.seconds;
  const R = 54, C = 2 * Math.PI * R;
  const history = item.log ? (p.logs[item.log.id] ?? []).slice(-7) : [];
  const best = item.log ? bestResult(p, item.log.id) : 0;
  const maxV = Math.max(best, item.log?.target ?? 0, 1);

  return (
    <section class="practice">
      <H class="practice-title">{item.title}</H>
      {item.visual && <figure class="visual"><Visual v={item.visual} /></figure>}
      <HowList steps={item.how} />
      <div class="timer">
        <svg viewBox="0 0 132 132" class="ring" aria-hidden="true">
          <circle cx="66" cy="66" r={R} fill="none" stroke="var(--line)" stroke-width="10" />
          <circle cx="66" cy="66" r={R} fill="none" stroke={finished ? 'var(--green)' : 'var(--paint, var(--blue))'} stroke-width="10" stroke-linecap="round"
            stroke-dasharray={`${C * pct} ${C}`} transform="rotate(-90 66 66)" />
        </svg>
        <div class="time" aria-live="polite">{finished ? 'Done' : fmt(left)}</div>
        <div class="timer-controls">
          <button class={`btn ${running ? 'ghost' : ''}`} type="button" onClick={toggle}>
            {running ? <><Pause width={20} /> Pause</> : finished ? <><Play width={20} /> Again</> : left < item.seconds ? <><Play width={20} /> Resume</> : <><Play width={20} /> Start {fmt(item.seconds)}</>}
          </button>
          {left < item.seconds && !finished && <button class="btn ghost small" type="button" onClick={reset}>Reset</button>}
        </div>
        <div class="metro-row">
          <label class="switch">
            <input type="checkbox" checked={click} onChange={(e) => setClick((e.target as HTMLInputElement).checked)} />
            <span>Metronome</span>
          </label>
          <div class="bpm-step" aria-label="Tempo">
            <button type="button" class="iconbtn" aria-label="5 bpm slower" onClick={() => setBpm(Math.max(40, bpm - 5))}>−</button>
            <span><b>{bpm}</b> bpm</span>
            <button type="button" class="iconbtn" aria-label="5 bpm faster" onClick={() => setBpm(Math.min(220, bpm + 5))}>+</button>
          </div>
          <div class="lamps" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} class={`${beat === i ? 'on' : ''} ${i === 0 ? 'accent' : ''}`} />)}</div>
        </div>
      </div>
      {item.log && (
        <div class="logbox">
          <label for={`log-${item.log.id}`}>{item.log.label}</label>
          <div class="log-input">
            <button type="button" class="iconbtn" aria-label="Less" onClick={() => { setValue(Math.max(0, value - 1)); setSaved(false); }}>−</button>
            <input id={`log-${item.log.id}`} type="number" inputMode="numeric" min={0} value={value}
              onInput={(e) => { setValue(Number((e.target as HTMLInputElement).value) || 0); setSaved(false); }} />
            <button type="button" class="iconbtn" aria-label="More" onClick={() => { setValue(value + 1); setSaved(false); }}>+</button>
            <span class="unit">{item.log.unit}</span>
            <button type="button" class="btn small" disabled={saved || value <= 0}
              onClick={() => { setProgress((q) => logResult(q, item.log!.id, value)); setSaved(true); sfx('correct'); }}>
              {saved ? <><Check width={18} /> Saved</> : 'Save result'}
            </button>
          </div>
          <div class="log-stats">
            <span><b>{best || '–'}</b> best</span>
            {item.log.target && <span><b>{item.log.target}</b> target</span>}
            {history.length > 0 && (
              <span class="spark" aria-label={`Last results: ${history.map((h) => h.v).join(', ')}`}>
                {history.map((h, i) => <i key={i} style={{ height: `${Math.max(8, (h.v / maxV) * 100)}%` }} title={`${h.d}: ${h.v}`} />)}
              </span>
            )}
          </div>
          {item.log.target && best >= item.log.target && <p class="goal-met">Target reached. Keep this in your daily warm-up so it stays easy.</p>}
        </div>
      )}
    </section>
  );
}

export function ChecklistView({ step, stepKey }: { step: Extract<Step, { t: 'checklist' }>; stepKey: string }) {
  const p = useProgress();
  const ticked = p.checks[stepKey] ?? [];
  const toggle = (i: number) => {
    const cur = getProgress().checks[stepKey] ?? [];
    setProgress((q) => setChecks(q, stepKey, cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));
  };
  return (
    <article class="explain">
      <h2>{step.title ?? 'Ready to move on?'}</h2>
      <p class="muted">Tick what you can already do. Anything you can’t tick yet is what to practise before the next lesson — you can still continue.</p>
      <ul class="checklist">
        {step.items.map((t, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={ticked.includes(i)} onChange={() => toggle(i)} />
              <span>{inline(t)}</span>
            </label>
          </li>
        ))}
      </ul>
    </article>
  );
}
