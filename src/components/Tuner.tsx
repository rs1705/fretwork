import { useEffect, useRef, useState } from 'preact/hooks';
import { STANDARD_TUNING, STRING_LABELS, freqToMidi, noteName } from '../content/theory';
import { centsOff } from '../audio/pitch';
import { playNote } from '../audio/engine';
import { MicGate } from './MicGate';
import type { Mic } from '../audio/engine';

const median = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

export function Tuner({ onAllTuned }: { onAllTuned?: () => void }) {
  return <MicGate why="The tuner listens to each string through your microphone.">{(mic) => <TunerLive mic={mic} onAllTuned={onAllTuned} />}</MicGate>;
}

function TunerLive({ mic, onAllTuned }: { mic: Mic; onAllTuned?: () => void }) {
  const [pinned, setPinned] = useState<number | null>(null);
  const [reading, setReading] = useState<{ s: number; cents: number; heard: string } | null>(null);
  const [tuned, setTuned] = useState<Set<number>>(new Set());
  const hist = useRef<number[]>([]);
  const inTuneSince = useRef(0);
  const pinnedRef = useRef(pinned);
  pinnedRef.current = pinned;

  useEffect(() => mic.listen(({ pitch }) => {
    if (!pitch || pitch.clarity < 0.85) { hist.current = []; inTuneSince.current = 0; return; }
    hist.current = [...hist.current.slice(-6), pitch.freq];
    const f = median(hist.current);
    const midi = freqToMidi(f);
    const s = pinnedRef.current ?? STANDARD_TUNING.reduce((best, m, i) => (Math.abs(midi - m) < Math.abs(midi - STANDARD_TUNING[best]) ? i : best), 0);
    const cents = centsOff(f, STANDARD_TUNING[s]);
    setReading({ s, cents, heard: noteName(midi) });
    if (Math.abs(cents) < 6) {
      if (!inTuneSince.current) inTuneSince.current = performance.now();
      else if (performance.now() - inTuneSince.current > 500) {
        setTuned((prev) => {
          if (prev.has(s)) return prev;
          const next = new Set(prev).add(s);
          if (next.size === 6) onAllTuned?.();
          return next;
        });
      }
    } else inTuneSince.current = 0;
  }), [mic]);

  const cents = reading ? Math.max(-50, Math.min(50, reading.cents)) : 0;
  const ok = reading && Math.abs(reading.cents) < 6;
  const angle = (cents / 50) * 60;
  const advice = !reading ? 'Pluck a string and let it ring.'
    : ok ? 'In tune. Move to the next string.'
    : reading.cents < 0 ? 'Too low — tighten the string a little.' : 'Too high — loosen the string a little.';

  return (
    <div class="tuner">
      <svg viewBox="0 0 300 170" width="100%" style={{ maxWidth: '420px', display: 'block', margin: '0 auto' }} role="img"
        aria-label={reading ? `${STRING_LABELS[reading.s]} string, ${Math.round(reading.cents)} cents` : 'Tuner waiting for a note'}>
        {Array.from({ length: 21 }, (_, i) => {
          const a = ((i - 10) / 10) * 60 * (Math.PI / 180);
          const r1 = i % 5 === 0 ? 112 : 120;
          return <line key={i} x1={150 + Math.sin(a) * r1} y1={150 - Math.cos(a) * r1} x2={150 + Math.sin(a) * 130} y2={150 - Math.cos(a) * 130}
            stroke={i === 10 ? 'var(--green)' : 'rgba(255,255,255,.35)'} stroke-width={i === 10 ? 5 : 2.5} stroke-linecap="round" />;
        })}
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '150px 150px', transition: 'transform 120ms ease-out' }}>
          <line x1="150" y1="150" x2="150" y2="30" stroke={ok ? 'var(--green)' : 'var(--amber)'} stroke-width="5" stroke-linecap="round" />
        </g>
        <circle cx="150" cy="150" r="12" fill={ok ? 'var(--green)' : 'var(--amber)'} />
        <text x="18" y="160" fill="rgba(255,255,255,.6)" font-size="13" font-weight="700">flat</text>
        <text x="282" y="160" fill="rgba(255,255,255,.6)" font-size="13" font-weight="700" text-anchor="end">sharp</text>
      </svg>
      <div style={{ textAlign: 'center' }}>
        <div class="display" style={{ fontSize: '56px', color: ok ? 'var(--green)' : '#fff' }}>
          {reading ? STRING_LABELS[reading.s] : '–'}
        </div>
        <p style={{ color: '#c9d3dc', margin: '6px 0 0' }} aria-live="polite">{advice}</p>
      </div>
      <div class="strings" role="group" aria-label="Choose a string">
        {STRING_LABELS.map((l, s) => (
          <button key={s} type="button" class={`${pinned === s || (pinned === null && reading?.s === s) ? 'on' : ''} ${tuned.has(s) ? 'tuned' : ''}`}
            aria-pressed={pinned === s}
            onClick={() => { setPinned(pinned === s ? null : s); playNote(STANDARD_TUNING[s]); }}>
            {l}
          </button>
        ))}
      </div>
      <p style={{ color: '#9fb0be', fontSize: '14px', textAlign: 'center', margin: '12px 0 0' }}>
        {pinned === null ? 'Auto-detecting the string. Tap a string to lock it and hear a reference note.' : 'Locked to one string. Tap it again for auto.'}
      </p>
    </div>
  );
}
