import { useRef } from 'preact/hooks';
import type { AmpPreset } from '../content/gear';

type Knobs = AmpPreset['knobs'];
const ORDER: (keyof Knobs)[] = ['gain', 'bass', 'mid', 'treble', 'reverb', 'volume'];
const LABEL: Record<keyof Knobs, string> = { gain: 'Gain', bass: 'Bass', mid: 'Middle', treble: 'Treble', reverb: 'Reverb', volume: 'Volume' };

/** A rotary 0–10 control. Drag up/down, or use arrow keys. */
export function Knob({ label, value, onChange, hot }: { label: string; value: number; onChange?: (v: number) => void; hot?: boolean }) {
  const start = useRef<{ y: number; v: number } | null>(null);
  const angle = -135 + (value / 10) * 270;
  const set = (v: number) => onChange?.(Math.max(0, Math.min(10, Math.round(v * 2) / 2)));
  return (
    <div class="knob">
      <div role="slider" tabIndex={onChange ? 0 : -1} aria-label={label} aria-valuemin={0} aria-valuemax={10} aria-valuenow={value}
        aria-readonly={!onChange}
        class={`knob-dial ${hot ? 'hot' : ''}`}
        onPointerDown={(e) => {
          if (!onChange) return;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          start.current = { y: e.clientY, v: value };
        }}
        onPointerMove={(e) => { if (start.current) set(start.current.v + (start.current.y - e.clientY) / 14); }}
        onPointerUp={() => { start.current = null; }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); set(value + 0.5); }
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); set(value - 0.5); }
        }}>
        <svg viewBox="-50 -50 100 100" aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => {
            const a = ((-135 + i * 27) * Math.PI) / 180;
            return <line key={i} x1={Math.sin(a) * 40} y1={-Math.cos(a) * 40} x2={Math.sin(a) * 46} y2={-Math.cos(a) * 46}
              stroke={i <= value ? 'var(--amber)' : 'rgba(255,255,255,.25)'} stroke-width="3" stroke-linecap="round" />;
          })}
          <g style={{ transform: `rotate(${angle}deg)`, transition: 'transform 380ms cubic-bezier(.3,1.4,.5,1)' }}>
            <circle r="31" fill="var(--knob)" stroke="rgba(0,0,0,.35)" stroke-width="3" />
            <circle r="24" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5" stroke-dasharray="2 3" />
            <rect x="-3" y="-29" width="6" height="16" rx="3" fill="var(--ink)" />
          </g>
        </svg>
      </div>
      <div class="knob-label">{label}</div>
      <div class="knob-value">{value}</div>
    </div>
  );
}

export function AmpFace({ knobs, onChange, name }: { knobs: Knobs; onChange?: (k: Knobs) => void; name?: string }) {
  return (
    <div class="amp">
      <div class="amp-top">
        <span class="amp-badge">fretwork</span>
        {name && <span class="amp-name">{name}</span>}
        <span class="amp-lamp" aria-hidden="true" />
      </div>
      <div class="amp-panel">
        {ORDER.map((k) => (
          <Knob key={k} label={LABEL[k]} value={knobs[k]} hot={k === 'gain' && knobs.gain >= 7}
            onChange={onChange ? (v) => onChange({ ...knobs, [k]: v }) : undefined} />
        ))}
      </div>
      <div class="amp-grille" aria-hidden="true" />
    </div>
  );
}
