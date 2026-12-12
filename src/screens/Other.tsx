import { useEffect, useRef, useState } from 'preact/hooks';
import { STAGES, ALL_LESSONS } from '../content';
import { GENRES } from '../content/genres';
import { Metronome, audio } from '../audio/engine';
import { Tuner } from '../components/Tuner';
import { Flame, Logo, Loop, Mic, Play } from '../components/Icons';
import { dayKey, streak, todayMinutes, stageUnlocked, type Progress } from '../state/progress';
import { setProgress, useProgress, resetProgress } from '../state/store';
import { enableMic, useMic } from '../audio/micstore';
import { navigate } from '../router';
import { buildPractice } from './Session';

// ---------- Practice hub ----------
export function PracticeHub() {
  const p = useProgress();
  const weakCount = Object.keys(p.weak).length;
  const hasLessons = Object.keys(p.lessons).length > 0;
  return (
    <div style={{ display: 'grid', gap: '18px', paddingTop: '22px' }}>
      <h1>Practice</h1>
      <div class="panel paint-green" style={{ display: 'grid', gap: '12px' }}>
        <h3>Review session</h3>
        <p class="muted" style={{ margin: 0 }}>
          {!hasLessons ? 'Finish your first lesson and review sessions will appear here.'
            : weakCount ? `${weakCount} ${weakCount === 1 ? 'question you missed is' : 'questions you missed are'} waiting, mixed with your recent lessons.`
            : 'No misses to fix. You’ll get a mix from your recent lessons.'}
        </p>
        <button class="btn" type="button" disabled={!hasLessons || !buildPractice().length} onClick={() => navigate('/practice')}>
          <Loop width={22} /> Start review (+10 XP)
        </button>
      </div>
      <div class="panel" style={{ display: 'grid', gap: '12px' }}>
        <h3>Daily routine</h3>
        <ol style={{ margin: 0, paddingLeft: '22px', lineHeight: 1.8 }}>
          <li>Tune up (1 min)</li>
          <li>Chord changes with the metronome at 60 bpm (3 min)</li>
          <li>Your current lesson (5 min)</li>
          <li>Play something you enjoy (as long as you like)</li>
        </ol>
        <button class="btn ghost" type="button" onClick={() => navigate('/tools')}>Open tuner and metronome</button>
      </div>
    </div>
  );
}

// ---------- Tools ----------
export function Tools() {
  return (
    <div style={{ display: 'grid', gap: '22px', paddingTop: '22px' }}>
      <h1>Tuner and metronome</h1>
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
    <div style={{ display: 'grid', gap: '18px', paddingTop: '22px' }}>
      <h1>Your progress</h1>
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
        <div style={{ display: 'flex', gap: '8px' }}>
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
            <Logo width={84} height={90} />
            <h1 style={{ fontSize: 'clamp(36px, 8vw, 54px)', fontStretch: '135%' }}>Learn electric guitar, five minutes at a time.</h1>
            <p class="muted" style={{ fontSize: '19px' }}>Short lessons that listen to you play. Pass each stage’s checkpoint to move from Basics to Intermediate to Advanced.</p>
            <div class="hero-strings" aria-hidden="true">
              {[5, 4.2, 3.4, 2.6, 2, 1.5].map((h, i) => (
                <i key={i} style={{ '--h': `${h}px`, '--i': i, '--c': ['var(--blue)', 'var(--green)', 'var(--amber)', 'var(--pink)', 'var(--red)', 'var(--blue)'][i] } as any} />
              ))}
            </div>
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
            {step === 0 ? 'Get started' : step < 3 ? 'Continue' : exp === 'some' ? 'Take the Basics checkpoint' : 'Start lesson one'}
          </button>
        </div>
      </footer>
    </div>
  );
}
