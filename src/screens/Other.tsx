import { useEffect, useRef, useState } from 'preact/hooks';
import { STAGES, ALL_LESSONS, EVERY_LESSON } from '../content';
import type { PracticeItem } from '../content/types';
import { PracticeCard } from '../components/Teach';
import { Guitar } from '../components/guitar/Guitars';
import { GENRES } from '../content/genres';
import { Metronome, audio } from '../audio/engine';
import { Tuner } from '../components/Tuner';
import { Check, Flame, Loop, Mic, Play } from '../components/Icons';
import { bestResult, currentLesson, dayKey, streak, todayMinutes, stageUnlocked, type Progress } from '../state/progress';
import { setProgress, useProgress, resetProgress } from '../state/store';
import { enableMic, useMic } from '../audio/micstore';
import { navigate } from '../router';
import { buildPractice } from './Session';

// ---------- Practice hub ----------
interface RoutineItem { label: string; item: PracticeItem }

/** Today's routine: warm-up, the weakest chord changes, and recent techniques — all from lessons already done. */
export function buildRoutine(p: Progress): RoutineItem[] {
  const done = ALL_LESSONS.filter((r) => p.lessons[r.lesson.id]);
  const items = done.flatMap((r) => r.lesson.steps.filter((s) => s.t === 'practice') as PracticeItem[]);
  if (!items.length) return [];
  const last = <T,>(xs: T[]) => xs[xs.length - 1];
  const byId = (id: string) => last(items.filter((x) => x.log?.id === id));
  const warm = byId('alt-spider-bpm') ?? byId('spider-bpm');
  const ratio = (x: PracticeItem) => bestResult(p, x.log!.id) / (x.log!.target ?? 30);
  const seen = new Set<string>();
  const omc = items.filter((x) => x.log?.id.startsWith('omc-') && !seen.has(x.log.id) && seen.add(x.log.id))
    .sort((a, b) => ratio(a) - ratio(b)).slice(0, 2);
  const titles = new Set<string>();
  const recent = items.filter((x) => x !== warm && !x.log?.id.startsWith('omc-') && x.log?.id !== 'spider-bpm' && x.seconds >= 90)
    .reverse().filter((x) => !titles.has(x.title) && titles.add(x.title)).slice(0, 2).reverse();
  const out: RoutineItem[] = [];
  if (warm) out.push({ label: 'Warm-up', item: warm });
  omc.forEach((item) => out.push({ label: 'Chord changes', item }));
  recent.forEach((item) => out.push({ label: 'Technique', item }));
  return out;
}

function RoutineRow({ n, r }: { n: number; r: RoutineItem }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div>
          <div class="step-label">{n}. {r.label}, {Math.round(r.item.seconds / 60) || 1} min</div>
          <strong style={{ fontFamily: 'var(--ui)' }}>{r.item.title}</strong>
        </div>
        <button class={`btn small ${open ? 'ghost' : ''}`} type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close' : 'Open'}</button>
      </div>
      {open && <div style={{ marginTop: '12px' }}><PracticeCard item={r.item} heading="h3" /></div>}
    </li>
  );
}

export function PracticeHub() {
  const p = useProgress();
  const routine = buildRoutine(p);
  const weakCount = Object.keys(p.weak).length;
  const cur = currentLesson(p);
  const hasLessons = Object.keys(p.lessons).length > 0;
  const mins = todayMinutes(p);
  return (
    <div class="stack paint-green">
      <header class="page-head">
        <h1>Today’s practice</h1>
        <p>{hasLessons ? `A routine built from the lessons you have done. ${mins} of ${p.goalMin} minutes practised today.` : 'Finish your first lesson and a daily routine will appear here.'}</p>
      </header>
      {!hasLessons && cur && <a class="btn" href={`#/lesson/${cur.lesson.id}`}>Start lesson 1.1</a>}
      {hasLessons && (
        <ol class="routine">
          <li>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <div><div class="step-label">Start: tune up, 1 min</div><strong style={{ fontFamily: 'var(--ui)' }}>Tune all six strings</strong></div>
              <a class="btn small ghost" href="#/tools">Tuner</a>
            </div>
          </li>
          {routine.map((r, i) => <RoutineRow key={r.item.title + i} n={i + 1} r={r} />)}
          {cur && (
            <li>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div><div class="step-label">Then: your next lesson</div><strong style={{ fontFamily: 'var(--ui)' }}>{cur.lesson.title}</strong></div>
                <a class="btn small" href={`#/lesson/${cur.lesson.id}`}>Start</a>
              </div>
            </li>
          )}
        </ol>
      )}
      <div class="panel" style={{ display: 'grid', gap: '10px' }}>
        <h3>Review questions</h3>
        <p class="muted" style={{ margin: 0 }}>
          {!hasLessons ? 'Questions from your lessons will be mixed in here.'
            : weakCount ? `${weakCount} ${weakCount === 1 ? 'question you missed is' : 'questions you missed are'} waiting, mixed with your recent lessons.`
            : 'A quick mix of questions from your recent lessons.'}
        </p>
        <button class="btn ghost" type="button" disabled={!hasLessons || !buildPractice().length} onClick={() => navigate('/practice')}>
          <Loop width={20} /> Start review
        </button>
      </div>
    </div>
  );
}

// ---------- Tools ----------
export function Tools() {
  return (
    <div class="stack">
      <header class="page-head"><h1>Tuner and metronome</h1><p>Pluck a string to tune it, or tap a string name to lock the tuner to it.</p></header>
      <Tuner />
      <MetronomePanel />
    </div>
  );
}

function MetronomePanel() {
  const [bpm, setBpm] = useState(80);
  const [on, setOn] = useState(false);
  const [beat, setBeat] = useState(-1);
  const m = useRef<Metronome | undefined>(undefined);
  const taps = useRef<number[]>([]);
  useEffect(() => () => m.current?.stop(), []);
  useEffect(() => { if (on && m.current) m.current.bpm = bpm; }, [bpm]);
  const toggle = () => {
    audio();
    m.current ??= new Metronome();
    if (on) { m.current.stop(); setOn(false); setBeat(-1); return; }
    m.current.onBeat = (b) => setBeat(b % 4);
    m.current.start(bpm);
    setOn(true);
  };
  const tapTempo = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 3000), now];
    if (taps.current.length >= 3) {
      const gaps = taps.current.slice(1).map((t, i) => t - taps.current[i]);
      setBpm(Math.round(Math.min(220, Math.max(40, 60000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)))));
    }
  };
  return (
    <div class="panel metro">
      <div class="lamps" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} class={`${beat === i ? 'on' : ''} ${i === 0 ? 'accent' : ''}`} />)}</div>
      <div class="bpm">{bpm}<small> bpm</small></div>
      <label class="sr-only" for="bpm">Tempo</label>
      <input id="bpm" type="range" min={40} max={200} value={bpm} onInput={(e) => setBpm(Number((e.target as HTMLInputElement).value))} />
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button class="btn ghost small" type="button" onClick={() => setBpm(Math.max(40, bpm - 5))} aria-label="5 bpm slower">−5</button>
        <button class={`btn ${on ? 'bad' : 'amber'}`} type="button" onClick={toggle}>{on ? 'Stop' : <><Play width={20} /> Start</>}</button>
        <button class="btn ghost small" type="button" onClick={() => setBpm(Math.min(200, bpm + 5))} aria-label="5 bpm faster">+5</button>
      </div>
      <button class="link" type="button" onClick={tapTempo}>Tap tempo</button>
    </div>
  );
}

// ---------- Progress ----------
export function ProgressScreen() {
  const p = useProgress();
  const days = 7 * 15;
  const today = new Date();
  const cells = Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1 - i));
    const xp = p.days[dayKey(d)]?.xp ?? 0;
    return { key: dayKey(d), xp, lvl: xp === 0 ? '' : xp < 15 ? 'l1' : xp < 35 ? 'l2' : 'l3' };
  });
  const totalMin = Math.round(Object.values(p.days).reduce((a, d) => a + d.seconds, 0) / 60);
  return (
    <div class="stack">
      <header class="page-head"><h1>Your progress</h1></header>
      <div class="results" style={{ padding: 0, maxWidth: "none" }}>
        <div class="tiles">
          <div><b style={{ color: 'var(--amber-dk)' }}>{streak(p)}</b><small>Day streak</small></div>
          <div><b style={{ color: 'var(--blue-dk)' }}>{p.xp}</b><small>Total XP</small></div>
          <div><b>{totalMin}</b><small>Minutes played</small></div>
        </div>
      </div>
      <div class="panel">
        <h3>Last 15 weeks</h3>
        <div class="heat" role="img" aria-label={`Practice calendar. Practised on ${cells.filter((c) => c.xp).length} of the last ${days} days.`}>
          {cells.map((c) => <i key={c.key} class={c.lvl} title={`${c.key}: ${c.xp} XP`} />)}
        </div>
      </div>
      <Records p={p} />
      <div class="panel stagelist">
        <h3>Stages and genres</h3>
        {STAGES.map((s) => {
          const all = ALL_LESSONS.filter((r) => r.stage === s);
          const done = all.filter((r) => p.lessons[r.lesson.id]).length;
          const t = p.tests[s.id];
          return (
            <div key={s.id} class={`row paint-${s.paint}`}>
              <div style={{ width: '120px', fontWeight: 700 }}>{s.level}</div>
              <div class="bar"><i style={{ width: `${(done / all.length) * 100}%`, background: 'var(--paint)' }} /></div>
              <div style={{ width: '150px', textAlign: 'right', fontSize: '14px' }} class="muted">
                {t?.passed ? `Passed, ${Math.round(t.best * 100)}%` : !stageUnlocked(p, s) ? 'Locked' : `${done} of ${all.length} lessons`}
              </div>
            </div>
          );
        })}
        {GENRES.map((g) => {
          const done = g.lessons.filter((l) => p.lessons[l.id]).length;
          return (
            <div key={g.id} class={`row paint-${g.paint}`}>
              <div style={{ width: '120px', fontWeight: 700 }}>{g.title}</div>
              <div class="bar"><i style={{ width: `${(done / g.lessons.length) * 100}%`, background: 'var(--paint)' }} /></div>
              <div style={{ width: '150px', textAlign: 'right', fontSize: '14px' }} class="muted">{done} of {g.lessons.length} lessons</div>
            </div>
          );
        })}
      </div>
      <Settings p={p} />
    </div>
  );
}

/** Best and latest results for every practice drill the learner has logged. */
function Records({ p }: { p: Progress }) {
  const labels = new Map<string, { label: string; unit: string; target?: number }>();
  for (const l of EVERY_LESSON) for (const s of l.steps) if (s.t === 'practice' && s.log && !labels.has(s.log.id)) labels.set(s.log.id, s.log);
  const ids = Object.keys(p.logs).filter((id) => p.logs[id]?.length);
  return (
    <div class="panel">
      <h3 style={{ marginBottom: '6px' }}>Practice records</h3>
      {!ids.length ? <p class="muted" style={{ margin: 0 }}>Save a result after a timed practice — chord changes, tempos — and your records appear here.</p> : (
        <ul class="records">
          {ids.map((id) => {
            const meta = labels.get(id);
            const list = p.logs[id];
            return (
              <li key={id}>
                <span>{meta?.label ?? id}<br /><small class="muted">{list.length} {list.length === 1 ? 'entry' : 'entries'}, latest {list[list.length - 1].v}{meta?.target ? `, target ${meta.target}` : ''}</small></span>
                <span><b>{bestResult(p, id)}</b> <small class="muted">{meta?.unit ?? ''}</small></span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Settings({ p }: { p: Progress }) {
  const [sure, setSure] = useState(false);
  return (
    <div class="panel" style={{ display: 'grid', gap: '14px' }}>
      <h3>Settings</h3>
      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <span>Sound effects and example audio</span>
        <input type="checkbox" checked={p.sound} onChange={(e) => setProgress({ ...p, sound: (e.target as HTMLInputElement).checked })}
          style={{ width: '24px', height: '24px', accentColor: 'var(--blue)' }} />
      </label>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <span>Daily goal</span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[5, 10, 15, 20].map((m) => (
            <button key={m} type="button" class={`btn small ${p.goalMin === m ? '' : 'ghost'}`} aria-pressed={p.goalMin === m}
              onClick={() => setProgress({ ...p, goalMin: m })}>{m} min</button>
          ))}
        </div>
      </div>
      {sure ? (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span>Erase all progress on this device?</span>
          <button class="btn bad small" type="button" onClick={() => { resetProgress(); navigate('/'); }}>Erase progress</button>
          <button class="btn ghost small" type="button" onClick={() => setSure(false)}>Cancel</button>
        </div>
      ) : (
        <button class="link" type="button" style={{ justifySelf: 'start', color: 'var(--red-dk)' }} onClick={() => setSure(true)}>Reset progress</button>
      )}
    </div>
  );
}

// ---------- Right column on desktop / goal widget ----------
export function GoalPanel({ p }: { p: Progress }) {
  const mins = todayMinutes(p);
  const pct = Math.min(1, mins / p.goalMin);
  const r = 30, c = 2 * Math.PI * r;
  return (
    <div class="panel" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`${mins} of ${p.goalMin} minutes today`}>
        <circle cx="38" cy="38" r={r} fill="none" stroke="var(--line)" stroke-width="9" />
        <circle cx="38" cy="38" r={r} fill="none" stroke="var(--amber)" stroke-width="9" stroke-linecap="round"
          stroke-dasharray={`${c * pct} ${c}`} transform="rotate(-90 38 38)" />
        <text x="38" y="44" text-anchor="middle" font-family="var(--display)" font-weight="900" font-size="18" fill="var(--ink)">{mins}</text>
      </svg>
      <div>
        <h3 style={{ marginBottom: '4px' }}>Daily goal</h3>
        <p class="muted" style={{ margin: 0, fontSize: '15px' }}>
          {pct >= 1 ? 'Done for today. Anything more is a bonus.' : `${mins} of ${p.goalMin} minutes played today.`}
        </p>
      </div>
    </div>
  );
}

export function StreakPanel({ p }: { p: Progress }) {
  const s = streak(p);
  const practisedToday = !!p.days[dayKey()]?.xp;
  return (
    <div class="panel" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <Flame width={46} height={46} style={{ color: s ? 'var(--amber)' : 'var(--line-2)' }} />
      <div>
        <h3 style={{ marginBottom: '4px' }}>{s} day streak</h3>
        <p class="muted" style={{ margin: 0, fontSize: '15px' }}>
          {practisedToday ? 'You’ve practised today.' : s ? 'Play a lesson today to keep it alive.' : 'Finish a lesson to start a streak.'}
        </p>
      </div>
    </div>
  );
}

// ---------- Onboarding ----------
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(10);
  const [exp, setExp] = useState<'new' | 'some' | null>(null);
  const [micState] = useMic();
  const finish = (to: string) => {
    setProgress((p) => ({ ...p, onboarded: true, goalMin: goal }));
    navigate(to);
  };
  const pct = ((step + 1) / 4) * 100;
  return (
    <div class="onboard">
      <header class="player-head">
        {step > 0 ? <button class="iconbtn" type="button" onClick={() => setStep(step - 1)} aria-label="Back">‹</button> : <span style={{ width: 38 }} />}
        <div class="bar"><i style={{ width: `${pct}%` }} /></div>
      </header>
      <div class="body">
        {step === 0 && (
          <>
            <div class="hero-guitar" aria-hidden="true"><Guitar model="s" id="hero" /></div>
            <h1>Learn electric guitar, step by step.</h1>
            <p class="muted" style={{ fontSize: '18px', margin: 0 }}>A complete course for total beginners: from holding the pick to barre chords and solos, one skill at a time.</p>
            <ul class="promise">
              <li><Check /> Clear, numbered instructions with realistic, labelled diagrams</li>
              <li><Check /> Timed practice that tracks your chord changes and tempos</li>
              <li><Check /> Checks your notes, chords and rhythm through the microphone</li>
            </ul>
          </>
        )}
        {step === 1 && (
          <>
            <h1>How much have you played?</h1>
            <div class="choices">
              <button type="button" class={`tile ${exp === 'new' ? 'selected' : ''}`} onClick={() => setExp('new')}>
                <span>I’ve never played<br /><small class="muted" style={{ fontWeight: 400 }}>Start at lesson one</small></span>
              </button>
              <button type="button" class={`tile ${exp === 'some' ? 'selected' : ''}`} onClick={() => setExp('some')}>
                <span>I know a few chords<br /><small class="muted" style={{ fontWeight: 400 }}>Take the Basics checkpoint to skip ahead</small></span>
              </button>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Pick a daily goal</h1>
            <p class="muted">Little and often beats long and rare. You can change this later.</p>
            <div class="choices">
              {[[5, 'Casual'], [10, 'Regular'], [15, 'Serious'], [20, 'Intense']].map(([m, l]) => (
                <button key={m} type="button" class={`tile ${goal === m ? 'selected' : ''}`} onClick={() => setGoal(m as number)}
                  style={{ justifyContent: 'space-between' }}>
                  <span>{l}</span><span class="muted">{m} min a day</span>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h1>Let Fretwork hear you</h1>
            <p class="muted">Lessons check your notes, chords and bends through the microphone. Sound is processed on this device and never recorded or uploaded.</p>
            <div class="mic-stage">
              <Mic width={48} height={48} style={{ color: micState === 'on' ? 'var(--green)' : 'var(--amber)' }} />
              <p class="hint">
                {micState === 'on' ? 'Microphone is on. Strum a string to check it hears you.'
                  : micState === 'denied' ? 'Microphone blocked. You can still learn and use “I played it” on playing steps.'
                  : micState === 'unsupported' ? 'This browser can’t use a microphone. You can still use “I played it”.'
                  : 'Place your phone or laptop near your amp or the guitar.'}
              </p>
              {(micState === 'off' || micState === 'denied') && (
                <button class="btn amber" type="button" onClick={() => void enableMic()}>Turn on microphone</button>
              )}
            </div>
          </>
        )}
      </div>
      <footer class="foot">
        <div class="foot-inner">
          {step === 3 ? <button class="btn ghost" type="button" onClick={() => finish(exp === 'some' ? '/test/basics' : '/')}>Skip for now</button> : <span />}
          <button class="btn" type="button" disabled={step === 1 && !exp}
            onClick={() => (step < 3 ? setStep(step + 1) : finish(exp === 'some' ? '/test/basics' : '/lesson/b-parts'))}>
            {step === 0 ? 'Get started' : step < 3 ? 'Continue' : exp === 'some' ? 'Take the Basics checkpoint' : 'Start lesson 1.1'}
          </button>
        </div>
      </footer>
    </div>
  );
}
