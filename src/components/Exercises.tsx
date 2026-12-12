import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Step } from '../content/types';
import { CHORDS, NOTE_NAMES, chordMidi, fretMidi, freqToMidi, noteName, stringName, type Pos } from '../content/theory';
import { Metronome, playChord, playNote, sfx } from '../audio/engine';
import { matchChord } from '../audio/chord';
import { patternTimes, scoreTaps } from '../audio/rhythm';
import { ChordDiagram } from './ChordDiagram';
import { Fretboard } from './Fretboard';
import { ListenButton, Visual } from './Visual';
import { MicGate } from './MicGate';
import { Tuner } from './Tuner';
import { Bulb, Play } from './Icons';
import type { Mic } from '../audio/engine';

export interface Outcome { correct: boolean; manual?: boolean; answer?: string }
export interface ExProps<T extends Step['t']> {
  step: Extract<Step, { t: T }>;
  /** True once the step is answered: freeze input, show feedback. */
  done: boolean;
  outcome?: Outcome;
  setCheck: (fn: (() => Outcome) | null) => void;
  resolve: (o: Outcome) => void;
}

const shuffle = <T,>(a: T[], seed: number) => {
  const out = [...a];
  let x = Math.abs(seed) % 233280 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    x = (x * 9301 + 49297) % 233280;
    const j = Math.floor((x / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/** Inline **bold** and paragraphs. */
export function Rich({ text }: { text: string }) {
  return (
    <div class="body">
      {text.split('\n\n').map((para, i) => (
        <p key={i}>{para.split(/(\*\*[^*]+\*\*)/).map((part, j) => (part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part))}</p>
      ))}
    </div>
  );
}

function Tip({ text }: { text?: string }) {
  return text ? <p class="tip"><Bulb />{text}</p> : null;
}

// ---------- Explain ----------
export function Explain({ step }: ExProps<'explain'>) {
  return (
    <div class="explain">
      <h2>{step.title}</h2>
      <Rich text={step.body} />
      {step.visual && <div class="visual"><Visual v={step.visual} /></div>}
      {step.sound && <div style={{ marginTop: '14px' }}><ListenButton sound={step.sound} label="Hear it" /></div>}
    </div>
  );
}

// ---------- Multiple choice ----------
export function Choice({ step, done, outcome, setCheck }: ExProps<'choice'>) {
  const [pick, setPick] = useState<number | null>(null);
  const chordOpts = step.options.every((o) => o.chord);
  useEffect(() => {
    setCheck(pick === null ? null : () => {
      const o = step.options[step.answer];
      return { correct: pick === step.answer, answer: o.label ?? o.chord };
    });
  }, [pick]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (!done && n >= 1 && n <= step.options.length) setPick(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done]);

  return (
    <>
      <h1 class="prompt">{step.prompt}</h1>
      {step.visual && <Visual v={step.visual} />}
      {step.sound && <div class="visual-wrap"><ListenButton sound={step.sound} auto label="Play again" /></div>}
      <div class={`choices ${chordOpts ? 'chords' : ''}`} role="radiogroup" aria-label="Answers" style={{ marginTop: '18px' }}>
        {step.options.map((o, i) => {
          const cls = done ? (i === step.answer ? 'right' : i === pick && !outcome?.correct ? 'wrong' : '') : pick === i ? 'selected' : '';
          return (
            <button key={i} type="button" role="radio" aria-checked={pick === i} disabled={done}
              class={`tile ${cls} ${o.chord ? 'chordtile' : ''}`}
              onClick={() => { setPick(i); sfx('tap'); if (o.chord) playChord(chordMidi(CHORDS[o.chord])); }}>
              {o.chord ? <ChordDiagram chord={o.chord} size={96} showName={false} /> : <span class="key">{i + 1}</span>}
              {o.label && <span>{o.label}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Tap the fretboard ----------
export function FretTap({ step, done, setCheck }: ExProps<'fret'>) {
  const [sel, setSel] = useState<Pos[]>([]);
  const all = step.mode === 'all';
  const same = (a: Pos, b: Pos) => a.s === b.s && a.f === b.f;
  useEffect(() => {
    setCheck(!sel.length ? null : () => {
      const correct = all
        ? sel.length === step.targets.length && step.targets.every((t) => sel.some((p) => same(p, t)))
        : step.targets.some((t) => same(t, sel[0]));
      const t = step.targets[0];
      return { correct, answer: all ? undefined : `${stringName(t.s)}, ${t.f === 0 ? 'open' : `fret ${t.f}`}` };
    });
  }, [sel]);
  const tap = (p: Pos) => {
    if (done) return;
    playNote(fretMidi(p.s, p.f));
    setSel((cur) => (all ? (cur.some((q) => same(q, p)) ? cur.filter((q) => !same(q, p)) : [...cur, p]) : [p]));
  };
  const right = done ? step.targets : undefined;
  const wrong = done ? sel.filter((p) => !step.targets.some((t) => same(t, p))) : undefined;
  return (
    <>
      <h1 class="prompt">{step.prompt}</h1>
      <Fretboard frets={step.frets} marks={step.marks} onTap={tap} selected={done ? undefined : sel} right={right} wrong={wrong} label={done ? 'note' : 'none'}
        ariaLabel="Fretboard. Tap a string at a fret." />
      <p class="muted" style={{ textAlign: 'center', marginTop: '12px', fontSize: '15px' }}>
        {all ? `Tap ${step.targets.length} spots. Tap again to remove one.` : 'The thin high e string is at the top, like in tab.'}
      </p>
    </>
  );
}

// ---------- Word-bank ordering ----------
export function Order({ step, done, outcome, setCheck }: ExProps<'order'>) {
  const bank = useMemo(() => shuffle([...step.answer, ...(step.extra ?? [])].map((label, id) => ({ id, label })), hash(step.prompt)), [step]);
  const [line, setLine] = useState<number[]>([]);
  useEffect(() => {
    setCheck(!line.length ? null : () => ({
      correct: line.length === step.answer.length && line.every((id, i) => bank.find((b) => b.id === id)!.label === step.answer[i]),
      answer: step.answer.join(' '),
    }));
  }, [line]);
  return (
    <>
      <h1 class="prompt">{step.prompt}</h1>
      <div class="answer-line" aria-label="Your answer" aria-live="polite">
        {line.map((id) => (
          <button key={id} type="button" class="chip" disabled={done} onClick={() => { sfx('tap'); setLine(line.filter((x) => x !== id)); }}
            style={done ? { borderColor: outcome?.correct ? 'var(--green)' : 'var(--red)' } : undefined}>
            {bank.find((b) => b.id === id)!.label}
          </button>
        ))}
      </div>
      <div class="bank" aria-label="Tiles">
        {bank.map((b) => {
          const used = line.includes(b.id);
          return (
            <button key={b.id} type="button" class={`chip ${used ? 'ghosted' : ''}`} disabled={done || used} aria-hidden={used}
              onClick={() => { sfx('tap'); setLine([...line, b.id]); }}>
              {b.label}
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Mic: single note (also bends) ----------
export function PlayNote(props: ExProps<'play-note'>) {
  const { step } = props;
  const target = step.bendTo ?? fretMidi(step.target.s, step.target.f);
  return (
    <>
      <h1 class="prompt">{step.prompt}</h1>
      <Fretboard frets={[Math.max(0, step.target.f - 3), Math.max(5, step.target.f + 3)]} marks={[step.target]} label="note" now={step.target} />
      <div style={{ height: '16px' }} />
      <MicGate why="Turn on the microphone so Fretwork can hear the note you play.">
        {(mic) => <NoteListener mic={mic} target={target} bend={!!step.bendTo} {...props} />}
      </MicGate>
      <Tip text={step.tip} />
    </>
  );
}

function NoteListener({ mic, target, bend, done, resolve }: ExProps<'play-note'> & { mic: Mic; target: number; bend: boolean }) {
  const [heard, setHeard] = useState<{ name: string; cents: number } | null>(null);
  const [hold, setHold] = useState(0);
  const holdRef = useRef(0);
  const last = useRef(performance.now());
  useEffect(() => {
    if (done) return;
    return mic.listen(({ pitch }) => {
      const now = performance.now();
      const dt = now - last.current;
      last.current = now;
      if (!pitch || pitch.clarity < 0.8) { holdRef.current = Math.max(0, holdRef.current - dt * 0.5); setHold(holdRef.current); return; }
      const m = freqToMidi(pitch.freq);
      // Accept the note or an octave-up harmonic.
      const off = [m - target, m - 12 - target].reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
      setHeard({ name: noteName(m), cents: Math.round(off * 100) });
      if (Math.abs(off) < (bend ? 0.35 : 0.4)) holdRef.current += dt;
      else holdRef.current = Math.max(0, holdRef.current - dt);
      setHold(holdRef.current);
      if (holdRef.current > 300) resolve({ correct: true });
    });
  }, [mic, done]);
  const needed = bend ? 'Push until the meter fills' : 'Let it ring';
  return (
    <div class="mic-stage" aria-live="polite">
      <div class="heard">{heard?.name ?? '…'}</div>
      <div class={`meter ${hold > 0 ? 'hold' : ''}`}><i style={{ width: `${Math.min(100, (hold / 300) * 100)}%` }} /></div>
      <p class="hint">
        {done ? 'Got it.' : !heard ? `Listening for ${NOTE_NAMES[((target % 12) + 12) % 12]}…`
          : Math.abs(heard.cents) < 40 ? needed
          : heard.cents < 0 ? (bend ? 'Push a little further' : 'That note is too low — check the fret and string')
          : bend ? 'Too far — ease off a little' : 'That note is too high — check the fret and string'}
      </p>
    </div>
  );
}

// ---------- Mic: chord ----------
export function PlayChord(props: ExProps<'play-chord'>) {
  const c = CHORDS[props.step.chord];
  return (
    <>
      <h1 class="prompt">{props.step.prompt ?? `Play ${c.name}`}</h1>
      <div class="visual-wrap" style={{ alignItems: 'center' }}>
        <ChordDiagram chord={props.step.chord} size={150} />
        <button class="listen" type="button" onClick={() => playChord(chordMidi(c))}><Play /> Hear it</button>
      </div>
      <MicGate why="Turn on the microphone so Fretwork can hear your chord.">
        {(mic) => <ChordListener mic={mic} {...props} />}
      </MicGate>
      <Tip text={props.step.tip ?? 'Strum once and let every string ring. If one is muted, lift that finger a little.'} />
    </>
  );
}

function ChordListener({ mic, step, done, resolve }: ExProps<'play-chord'> & { mic: Mic }) {
  const c = CHORDS[step.chord];
  const [present, setPresent] = useState<number[]>([]);
  const [hold, setHold] = useState(0);
  const avg = useRef<number[][]>([]);
  const holdRef = useRef(0);
  const last = useRef(performance.now());
  useEffect(() => {
    if (done) return;
    return mic.listen(({ chroma, level }) => {
      const now = performance.now();
      const dt = now - last.current;
      last.current = now;
      if (level < Math.max(0.01, mic.noiseFloor * 3)) { avg.current = []; holdRef.current = Math.max(0, holdRef.current - dt); setHold(holdRef.current); return; }
      avg.current = [...avg.current.slice(-9), chroma];
      const mean = chroma.map((_, i) => avg.current.reduce((a, f) => a + f[i], 0) / avg.current.length);
      const m = matchChord(mean, c.tones);
      setPresent(m.present);
      holdRef.current = m.ok ? holdRef.current + dt : Math.max(0, holdRef.current - dt * 0.5);
      setHold(holdRef.current);
      if (holdRef.current > 350) resolve({ correct: true });
    });
  }, [mic, done]);
  return (
    <div class="mic-stage" aria-live="polite">
      <div class="seq-dots" aria-label="Chord notes heard">
        {c.tones.map((pc) => <span key={pc} class={done || present.includes(pc) ? 'hit' : ''}>{NOTE_NAMES[pc]}</span>)}
      </div>
      <div class={`meter ${hold > 0 ? 'hold' : ''}`}><i style={{ width: `${Math.min(100, (hold / 350) * 100)}%` }} /></div>
      <p class="hint">{done ? 'Sounds right.' : present.length ? 'Keep it ringing…' : 'Strum the chord.'}</p>
    </div>
  );
}

// ---------- Mic: note sequence (scales, riffs, legato) ----------
export function PlaySeq(props: ExProps<'play-seq'>) {
  const { step } = props;
  const [idx, setIdx] = useState(0);
  const fs = step.notes.map((n) => n.f);
  const frets: [number, number] = [Math.max(0, Math.min(...fs) - 1), Math.max(Math.min(...fs) + 4, Math.max(...fs) + 1)];
  return (
    <>
      <h1 class="prompt">{step.prompt}</h1>
      <Fretboard frets={frets} marks={step.notes} label="note" now={step.notes[Math.min(idx, step.notes.length - 1)]}
        right={step.notes.slice(0, idx)} roots={step.visual?.kind === 'fretboard' ? step.visual.roots : undefined} />
      <div style={{ height: '16px' }} />
      <MicGate why="Turn on the microphone and play each note — the next one lights up when you hit it.">
        {(mic) => <SeqListener mic={mic} idx={idx} setIdx={setIdx} {...props} />}
      </MicGate>
      <Tip text={step.tip} />
    </>
  );
}

function SeqListener({ mic, step, done, resolve, idx, setIdx }: ExProps<'play-seq'> & { mic: Mic; idx: number; setIdx: (n: number) => void }) {
  const idxRef = useRef(idx);
  const hold = useRef(0);
  const last = useRef(performance.now());
  useEffect(() => {
    if (done) return;
    return mic.listen(({ pitch }) => {
      const now = performance.now();
      const dt = now - last.current;
      last.current = now;
      const i = idxRef.current;
      if (i >= step.notes.length || !pitch || pitch.clarity < 0.8) return;
      const target = fretMidi(step.notes[i].s, step.notes[i].f);
      const m = freqToMidi(pitch.freq);
      const off = Math.min(Math.abs(m - target), Math.abs(m - 12 - target));
      hold.current = off < 0.45 ? hold.current + dt : 0;
      if (hold.current > 110) {
        hold.current = 0;
        idxRef.current = i + 1;
        setIdx(i + 1);
        if (i + 1 >= step.notes.length) resolve({ correct: true });
      }
    });
  }, [mic, done]);
  return (
    <div class="mic-stage" aria-live="polite">
      <div class="seq-dots">
        {step.notes.map((n, i) => (
          <span key={i} class={i < idx || done ? 'hit' : i === idx ? 'now' : ''}>{noteName(fretMidi(n.s, n.f))}</span>
        ))}
      </div>
      <p class="hint">{done ? 'Clean run.' : `Note ${Math.min(idx + 1, step.notes.length)} of ${step.notes.length}: ${noteName(fretMidi(step.notes[Math.min(idx, step.notes.length - 1)].s, step.notes[Math.min(idx, step.notes.length - 1)].f))}`}</p>
    </div>
  );
}

// ---------- Tap-along rhythm ----------
export function Rhythm({ step, done, resolve }: ExProps<'rhythm'>) {
  const [phase, setPhase] = useState<'idle' | 'count' | 'play' | 'scored'>('idle');
  const [count, setCount] = useState('');
  const [nowBeat, setNowBeat] = useState(-1);
  const [hits, setHits] = useState<boolean[] | null>(null);
  const [flash, setFlash] = useState(false);
  const metro = useRef<Metronome | undefined>(undefined);
  const taps = useRef<number[]>([]);
  const beats = useRef<number[]>([]);
  const beatMs = 60000 / step.bpm;
  const bpb = step.beatsPerBar ?? 4;
  // Straight eighths read "&"; swung/triplet offsets read "a".
  const counting = step.pattern.map((p) => (p % 1 === 0 ? String(p + 1) : Math.abs((p % 1) - 0.5) < 0.01 ? '&' : 'a'));

  const tap = () => {
    if (phase !== 'play' && phase !== 'count') return;
    taps.current.push(performance.now());
    setFlash(true);
    setTimeout(() => setFlash(false), 90);
  };

  const start = () => {
    const m = (metro.current ??= new Metronome());
    taps.current = [];
    setHits(null);
    setPhase('count');
    m.beatsPerBar = bpb;
    const firstBeat = m.start(step.bpm, 0.15);
    const playStart = firstBeat + bpb * beatMs;
    beats.current = patternTimes(playStart, step.bpm, step.pattern, step.bars, bpb);
    const totalBeats = bpb + step.bars * bpb;
    m.onBeat = (b) => {
      if (b < bpb) setCount(String(bpb - b));
      else { setPhase('play'); setCount(''); }
      if (b >= totalBeats) {
        m.stop();
        const tol = Math.min(140, beatMs * 0.3);
        const played = taps.current.filter((t) => t > playStart - tol);
        const r = scoreTaps(played, beats.current, tol);
        setHits(beats.current.map((bt) => played.some((t) => Math.abs(t - bt) <= tol)));
        setPhase('scored');
        const correct = r.accuracy >= 0.7 && r.extra <= Math.ceil(beats.current.length * 0.3);
        const early = r.offsets.length ? r.offsets.reduce((a, b) => a + b, 0) / r.offsets.length : 0;
        resolve({ correct, answer: correct ? undefined : `${r.hits} of ${beats.current.length} on time${Math.abs(early) > 40 ? (early < 0 ? ' — you were rushing' : ' — you were dragging') : ''}` });
      }
    };
  };

  // Highlight the expected beat as the bar plays.
  useEffect(() => {
    if (phase !== 'play') return;
    let raf = 0;
    const loop = () => {
      const t = performance.now();
      const i = beats.current.findIndex((b) => Math.abs(t - b) < beatMs * 0.25);
      setNowBeat(i);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); tap(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); metro.current?.stop(); };
  }, [phase]);

  return (
    <>
      <h1 class="prompt">{step.prompt}</h1>
      <div class="beats" aria-label="Beats in this pattern">
        {Array.from({ length: step.bars }, (_, bar) => (
          <div key={bar} class="bar-group" aria-label={`Bar ${bar + 1}`}>
            {step.pattern.map((_, i) => {
              const k = bar * step.pattern.length + i;
              const state = hits ? (hits[k] ? 'hit' : 'miss') : nowBeat === k ? 'now' : '';
              const cls = step.accents?.includes(i) ? `${state} accent` : state;
              return <span key={k} class={cls}>{step.strums ? step.strums[i] : counting[i]}</span>;
            })}
          </div>
        ))}
      </div>
      <div class="countin" aria-live="assertive">{phase === 'count' ? `Count in… ${count}` : phase === 'play' ? 'Play!' : ''}</div>
      <div style={{ display: 'grid', justifyItems: 'center', gap: '18px', marginTop: '12px' }}>
        {phase === 'idle' || (phase === 'scored' && !done) ? (
          <button class="btn amber" type="button" onClick={start}><Play width={22} /> Start ({step.bpm} bpm)</button>
        ) : (
          <button class={`pad ${flash ? 'hit' : ''}`} type="button" onPointerDown={(e) => { e.preventDefault(); tap(); }} disabled={phase === 'scored'}>
            {phase === 'scored' ? 'Done' : 'Tap'}
          </button>
        )}
      </div>
      <Tip text={step.tip ?? 'You get one bar of clicks to count in. Tap the pad (or press Space) each time you strum or pick.'} />
    </>
  );
}

// ---------- Tune ----------
export function Tune({ step, setCheck }: ExProps<'tune'>) {
  useEffect(() => { setCheck(() => ({ correct: true })); }, []);
  return (
    <>
      <h1 class="prompt">{step.prompt ?? 'Tune your guitar'}</h1>
      <Tuner />
    </>
  );
}
