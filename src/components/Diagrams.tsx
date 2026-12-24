import type { Pos } from '../content/theory';
import { GuitarArt, GuitarDefs, MODELS, posts } from './guitar/Guitars';
import { smoothClosed } from './guitar/geometry';

// ---------- Tab ----------
export type TabNote = Pos & {
  /** h hammer-on, p pull-off, / slide up, \ slide down, b bend (b7 = bend to fret 7), ~ vibrato, x muted */
  tech?: string;
  /** Other notes struck at the same time (a chord or double-stop). */
  with?: Pos[];
  /** Palm mute this note. */
  pm?: boolean;
};
const TAB_NAMES = ['e', 'B', 'G', 'D', 'A', 'E'];

/**
 * Six lines, thinnest string (high e) on top — the same as looking down at the guitar in your lap.
 * Numbers are frets; read left to right.
 */
export function Tab({ notes, counts, perBar }: { notes: TabNote[]; counts?: string[]; perBar?: number }) {
  const COL = 46, LEFT = 58, ROW = 22, TOP = 40;
  const W = LEFT + notes.length * COL + 18;
  const H = TOP + ROW * 5 + (counts ? 44 : 20);
  const y = (s: number) => TOP + (5 - s) * ROW;
  const x = (i: number) => LEFT + i * COL + COL / 2;
  const bendLabel = (n: TabNote) => {
    const to = Number(n.tech?.slice(1));
    const d = to ? to - n.f : 2;
    return d === 1 ? '½' : d === 2 ? 'full' : `${d / 2}`;
  };
  const pmRuns: [number, number][] = [];
  notes.forEach((n, i) => {
    if (!n.pm) return;
    const last = pmRuns[pmRuns.length - 1];
    if (last && last[1] === i - 1) last[1] = i; else pmRuns.push([i, i]);
  });
  return (
    <div class="fb-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} class="tab" style={{ minWidth: `${Math.min(W * 0.7, 1200)}px` }} role="img"
        aria-label={`Tab: ${notes.map((n) => `${TAB_NAMES[5 - n.s]} string fret ${n.f}${n.tech ? ` ${n.tech}` : ''}`).join(', ')}`}>
        {/* TAB clef and string names */}
        {['T', 'A', 'B'].map((c, i) => (
          <text key={c} x="12" y={TOP + ROW * 1.15 + i * ROW * 1.05} font-size="17" font-weight="800" fill="#10162f" font-family="var(--display)">{c}</text>
        ))}
        {TAB_NAMES.map((n, i) => (
          <g key={n + i}>
            <text x="40" y={TOP + i * ROW + 5} text-anchor="middle" font-size="13" fill="#6b7393">{n}</text>
            <line x1={LEFT - 6} x2={W - 8} y1={TOP + i * ROW} y2={TOP + i * ROW} stroke="#9aa1b8" stroke-width="1.4" />
          </g>
        ))}
        <line x1={LEFT - 6} x2={LEFT - 6} y1={TOP} y2={TOP + ROW * 5} stroke="#10162f" stroke-width="2" />
        <line x1={W - 8} x2={W - 8} y1={TOP} y2={TOP + ROW * 5} stroke="#10162f" stroke-width="2" />
        {perBar && Array.from({ length: Math.floor((notes.length - 1) / perBar) }, (_, b) => {
          const bx = LEFT + (b + 1) * perBar * COL;
          return <line key={b} x1={bx} x2={bx} y1={TOP} y2={TOP + ROW * 5} stroke="#10162f" stroke-width="1.4" />;
        })}
        {pmRuns.map(([a, b]) => (
          <g key={`pm${a}`}>
            <text x={x(a) - 12} y={TOP - 16} font-size="12" font-weight="700" fill="#10162f">P.M.</text>
            {b > a && <path d={`M${x(a) + 22} ${TOP - 20} H${x(b) + 10} v6`} stroke="#10162f" stroke-width="1.2" stroke-dasharray="4 3" fill="none" />}
          </g>
        ))}
        {notes.map((n, i) => {
          const cx = x(i);
          const all = [n, ...(n.with ?? [])];
          const prev = notes[i - 1];
          const t = n.tech ?? '';
          return (
            <g key={i}>
              {(t === 'h' || t === 'p') && prev && (
                <g>
                  <path d={`M${x(i - 1) + 4} ${y(n.s) - 12} Q${(x(i - 1) + cx) / 2} ${y(n.s) - 28} ${cx - 4} ${y(n.s) - 12}`} fill="none" stroke="#10162f" stroke-width="1.4" />
                  <text x={(x(i - 1) + cx) / 2} y={y(n.s) - 25} text-anchor="middle" font-size="12" font-weight="700" fill="#10162f">{t}</text>
                </g>
              )}
              {(t === '/' || t === '\\') && prev && (
                <line x1={x(i - 1) + 12} x2={cx - 12} y1={y(n.s) + (t === '/' ? 6 : -6)} y2={y(n.s) + (t === '/' ? -6 : 6)} stroke="#10162f" stroke-width="1.6" />
              )}
              {all.map((p, j) => (
                <g key={j}>
                  <rect x={cx - 12} y={y(p.s) - 10} width="24" height="20" fill="#fff" />
                  <text x={cx} y={y(p.s) + 5.5} text-anchor="middle" font-size="16" font-weight="700" fill="#10162f" font-family="var(--display)">{t === 'x' ? '×' : p.f}</text>
                </g>
              ))}
              {t.startsWith('b') && (
                <g>
                  <path d={`M${cx + 11} ${y(n.s)} q 12 0 13 -${y(n.s) - TOP + 18}`} fill="none" stroke="#10162f" stroke-width="1.5" />
                  <path d={`M${cx + 24} ${TOP - 18} l-4 7 h8z`} fill="#10162f" />
                  <text x={cx + 24} y={TOP - 23} text-anchor="middle" font-size="11" font-weight="700" fill="#10162f">{bendLabel(n)}</text>
                </g>
              )}
              {t === '~' && <path d={`M${cx + 13} ${y(n.s) - 12} q3 -4 6 0 t6 0 t6 0 t6 0`} fill="none" stroke="#10162f" stroke-width="1.5" />}
              {counts?.[i] && (
                <text x={cx} y={TOP + ROW * 5 + 30} text-anchor="middle" font-size="14" font-weight={/^\d$/.test(counts[i]) ? 700 : 400}
                  fill={/^\d$/.test(counts[i]) ? '#10162f' : '#6b7393'}>{counts[i]}</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ---------- Strumming pattern ----------
function countsFor(n: number) {
  if (n === 16) return Array.from({ length: 16 }, (_, i) => [String(i / 4 + 1), 'e', '&', 'a'][i % 4]).map((c, i) => (i % 4 === 0 ? String(i / 4 + 1) : c));
  if (n === 6) return ['1', '2', '3', '4', '5', '6'];
  if (n === 12) return Array.from({ length: 12 }, (_, i) => (i % 2 ? '&' : String(i / 2 + 1)));
  if (n === 4) return ['1', '2', '3', '4'];
  return Array.from({ length: n }, (_, i) => (i % 2 ? '&' : String(i / 2 + 1)));
}

/**
 * pattern: one character per slot — D down, U up, - keep the hand moving but miss the strings.
 * 8 slots = eighth notes in 4/4, 16 = sixteenths, 6 = six beats (dadra).
 */
export function StrumPattern({ pattern, accents = [] }: { pattern: string; accents?: number[] }) {
  const slots = pattern.replace(/\s/g, '').split('');
  const counts = countsFor(slots.length);
  const COL = slots.length > 8 ? 34 : 48;
  const W = slots.length * COL + 20;
  const H = 128;
  return (
    <div class="fb-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} class="strum" style={{ minWidth: `${Math.min(W * 0.72, 900)}px` }} role="img"
        aria-label={`Strumming pattern: ${slots.map((c, i) => `${counts[i]} ${c === 'D' ? 'down' : c === 'U' ? 'up' : 'miss'}`).join(', ')}`}>
        {slots.map((c, i) => {
          const cx = 10 + i * COL + COL / 2;
          const onBeat = /^\d$/.test(counts[i]);
          const hit = c === 'D' || c === 'U';
          const down = c === 'D' || (c === '-' && i % 2 === 0 && slots.length !== 6);
          const d = down
            ? `M${cx - 5} 18 h10 v42 h9 l-14 22 l-14 -22 h9z`
            : `M${cx - 5} 82 h10 v-42 h9 l-14 -22 l-14 22 h9z`;
          return (
            <g key={i}>
              {onBeat && <rect x={cx - COL / 2 + 3} y="8" width={COL - 6} height="84" rx="8" fill="#eef1f8" />}
              <path d={d} fill={hit ? (accents.includes(i) ? 'var(--root)' : '#10162f') : 'none'}
                stroke={hit ? 'none' : '#b4bacb'} stroke-width="1.6" stroke-dasharray={hit ? undefined : '4 3'} />
              {accents.includes(i) && <text x={cx} y="104" text-anchor="middle" font-size="13" font-weight="800" fill="var(--root)">&gt;</text>}
              <text x={cx} y="122" text-anchor="middle" font-size="15" font-weight={onBeat ? 800 : 500} fill={onBeat ? '#10162f' : '#6b7393'}>{counts[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ---------- Fretting hand: finger numbers ----------
const SKIN = '#f3e0cf';
const LINE = '#6b4f3d';

/** A left hand seen from the back, fingers up: 1 index, 2 middle, 3 ring, 4 little finger, T thumb. */
export function HandDiagram() {
  const fingers = [
    { n: 4, x: -52, y: -24, a: -13, len: 92, w: 22 },
    { n: 3, x: -21, y: -38, a: -5, len: 124, w: 25 },
    { n: 2, x: 10, y: -42, a: 1, len: 134, w: 26 },
    { n: 1, x: 40, y: -34, a: 8, len: 118, w: 25 },
  ];
  const palm = smoothClosed([[-64, -30], [-70, 10], [-66, 62], [-52, 104], [-40, 150], [40, 150], [48, 108], [62, 70], [70, 28], [64, -36], [36, -46], [6, -50], [-26, -46]], 1);
  const thumb = { x: 56, y: 58, a: 54, len: 96, w: 30 };
  const shape = (f: { x: number; y: number; a: number; len: number; w: number }, k: string, fill: string, stroke?: string) => (
    <rect key={k} x={-f.w / 2} y={-f.len} width={f.w} height={f.len + f.w} rx={f.w / 2}
      transform={`translate(${f.x} ${f.y}) rotate(${f.a})`} fill={fill} stroke={stroke} stroke-width={stroke ? 5 : 0} />
  );
  const tip = (f: { x: number; y: number; a: number; len: number }, extra: number) => {
    const r = (f.a * Math.PI) / 180;
    return [f.x + Math.sin(r) * (f.len + extra), f.y - Math.cos(r) * (f.len + extra)];
  };
  return (
    <svg viewBox="-150 -232 340 400" class="hand" role="img"
      aria-label="Fretting hand finger numbers: index finger 1, middle finger 2, ring finger 3, little finger 4, thumb T">
      {/* Outline pass then fill pass gives one clean silhouette */}
      <g>
        <path d={palm} fill={LINE} stroke={LINE} stroke-width="5" />
        {fingers.map((f, i) => shape(f, `o${i}`, LINE, LINE))}
        {shape(thumb, 'ot', LINE, LINE)}
      </g>
      <g>
        <path d={palm} fill={SKIN} />
        {fingers.map((f, i) => shape(f, `f${i}`, SKIN))}
        {shape(thumb, 'ft', SKIN)}
      </g>
      {/* Nails and knuckle creases */}
      {[...fingers, thumb].map((f, i) => (
        <g key={`d${i}`} transform={`translate(${f.x} ${f.y}) rotate(${f.a})`} fill="none" stroke="#c49d86" stroke-width="1.6" stroke-linecap="round">
          <rect x={-f.w * 0.3} y={-f.len + 3} width={f.w * 0.6} height={f.w * 0.78} rx={f.w * 0.28} fill="#f8ece5" stroke="#cfae9c" />
          <path d={`M${-f.w * 0.28} ${-f.len * 0.58} q${f.w * 0.28} 4 ${f.w * 0.56} 0`} />
          <path d={`M${-f.w * 0.3} ${-f.len * 0.25} q${f.w * 0.3} 5 ${f.w * 0.6} 0`} />
        </g>
      ))}
      {/* Labels */}
      {fingers.map((f) => {
        const [lx, ly] = tip(f, 30);
        return (
          <g key={`l${f.n}`}>
            <circle cx={lx} cy={ly} r="16" fill="#10162f" />
            <text x={lx} y={ly + 6} text-anchor="middle" font-size="17" font-weight="800" fill="#fff">{f.n}</text>
          </g>
        );
      })}
      {(() => {
        const [lx, ly] = tip(thumb, 30);
        return (
          <g>
            <circle cx={lx} cy={ly} r="16" fill="#fff" stroke="#10162f" stroke-width="2.5" />
            <text x={lx} y={ly + 6} text-anchor="middle" font-size="17" font-weight="800" fill="#10162f">T</text>
          </g>
        );
      })()}
      <text x="-150" y="-212" font-size="14" fill="#4b5375">Your fretting hand</text>
    </svg>
  );
}

// ---------- Pick grip ----------
/**
 * A technical view of the pick: where the thumb pad presses, where the index finger supports it from
 * behind, and how much tip should show.
 */
export function PickGrip() {
  const pick = 'M0 -96 C52 -96 78 -66 72 -20 C66 24 32 70 9 92 C4 97 -4 97 -9 92 C-32 70 -66 24 -72 -20 C-78 -66 -52 -96 0 -96Z';
  return (
    <svg viewBox="-200 -132 420 292" class="pickgrip" role="img"
      aria-label="How to hold a pick: the side of your index finger's first joint supports it from behind, your thumb pad presses it flat from the front, and only 2 to 3 millimetres of the tip shows, pointing at the strings.">
      <defs>
        <linearGradient id="pk" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#ff8a4c" /><stop offset=".55" stop-color="#f05a22" /><stop offset="1" stop-color="#c63e12" />
        </linearGradient>
        <linearGradient id="pkshine" x1="0" x2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".35" /><stop offset=".5" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
      </defs>
      {/* Index finger behind the pick (dashed: it is underneath) */}
      <path d="M-200 -36 C-120 -44 -60 -30 -24 -4 C-6 10 4 30 -2 48 L-40 48 C-36 26 -60 10 -100 6 C-140 2 -170 6 -200 10Z"
        fill="#f3e0cf" stroke="#6b4f3d" stroke-width="2" stroke-dasharray="7 5" opacity=".9" />
      {/* Pick */}
      <path d={pick} fill="url(#pk)" stroke="#8f2a0c" stroke-width="2" />
      <path d={pick} fill="url(#pkshine)" />
      {/* Thumb pad pressing on the front */}
      <path d="M-58 -44 C-58 -86 70 -86 70 -44 C70 6 40 62 6 70 C-28 62 -58 6 -58 -44Z" fill="#f3e0cf" fill-opacity=".94" stroke="#6b4f3d" stroke-width="2.4" />
      <path d="M-30 -30 q36 -16 72 0" fill="none" stroke="#c49d86" stroke-width="2" />
      <path d="M-24 -8 q30 -12 60 0" fill="none" stroke="#c49d86" stroke-width="2" />
      {/* Strings below the tip */}
      {[0, 1, 2].map((i) => <line key={i} x1="-200" x2="200" y1={118 + i * 12} y2={118 + i * 12} stroke="#8d949b" stroke-width={3 - i * 0.6} />)}
      {/* Tip measurement */}
      <path d="M18 72 h60 M14 96 h64 M70 72 v24" stroke="#10162f" stroke-width="1.6" fill="none" />
      <text x="84" y="82" font-size="17" font-weight="700" fill="#10162f">2–3 mm</text>
      <text x="84" y="100" font-size="15" fill="#4b5375">of tip showing</text>
      {/* Labels */}
      <text x="70" y="-108" font-size="17" font-weight="700" fill="#10162f">Thumb pad, flat</text>
      <path d="M96 -102 L48 -48" stroke="#10162f" stroke-width="1.6" />
      <text x="-196" y="-112" font-size="17" font-weight="700" fill="#10162f">Index finger behind</text>
      <text x="-196" y="-92" font-size="15" fill="#4b5375">the pick rests on the side</text>
      <text x="-196" y="-74" font-size="15" fill="#4b5375">of its first joint</text>
      <path d="M-150 -68 L-120 -40" stroke="#10162f" stroke-width="1.6" />
    </svg>
  );
}

// ---------- Playing position ----------
/** The guitar as a right-handed player holds it, seen from the front, with numbered contact points. */
export function Posture() {
  const m = MODELS.s;
  const rot = 75; // headstock to the right and raised about 15°
  const cx = 0, cy = 800;
  const P = (x: number, y: number) => {
    const r = (rot * Math.PI) / 180, dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(r) - dy * Math.sin(r), cy + dx * Math.sin(r) + dy * Math.cos(r)];
  };
  const callouts: [number[], string][] = [[P(-150, 880), '1'], [P(118, 735), '2'], [P(-20, 300), '3'], [P(0, 120), '4']];
  const [hx] = P(0, 30);
  const [nx, ny] = P(0, 640);
  return (
    <svg viewBox="-330 470 1190 560" class="posture" role="img"
      aria-label="Playing position seen from the front. 1: the picking forearm rests on the top edge of the body. 2: the body's waist sits on your right thigh. 3: the fretting thumb sits behind the neck. 4: the neck points slightly up, about 15 degrees.">
      <GuitarDefs id="pos" m={m} />
      <g transform={`rotate(${rot} ${cx} ${cy})`}><GuitarArt id="pos" m={m} /></g>
      {/* Horizontal reference and neck line to show the angle */}
      <line x1={nx} y1={ny} x2={hx + 40} y2={ny} stroke="#10162f" stroke-width="3" stroke-dasharray="14 10" opacity=".6" />
      <path d={`M${nx + 300} ${ny} A300 300 0 0 0 ${nx + 300 * Math.cos(0.262)} ${ny - 300 * Math.sin(0.262)}`} fill="none" stroke="#10162f" stroke-width="3" />
      {callouts.map(([[x, y], n]) => (
        <g key={n}>
          <circle cx={x} cy={y} r="34" fill="#10162f" stroke="#fff" stroke-width="5" />
          <text x={x} y={y + 13} text-anchor="middle" font-size="38" font-weight="800" fill="#fff">{n}</text>
        </g>
      ))}
    </svg>
  );
}

export const POSTURE_LEGEND = [
  'Your picking forearm rests on the top edge of the body, near the bridge.',
  'The dip (waist) of the body sits on your right thigh. Sit up straight, feet flat.',
  'Your fretting thumb rests behind the neck, roughly behind your middle finger.',
  'Tilt the neck up slightly — about 15° — so your fretting wrist stays straight.',
];

// ---------- Which peg tunes which string ----------
export function TuningHead() {
  const m = MODELS.s;
  const P = posts(m);
  const names = ['6 · low E', '5 · A', '4 · D', '3 · G', '2 · B', '1 · high e'];
  return (
    <svg viewBox="-185 -2 265 250" class="tuninghead" role="img"
      aria-label="Headstock: the tuner nearest the nut tunes the thick low E string; moving up, the pegs tune A, D, G, B and, at the tip, the thin high e string.">
      <GuitarDefs id="th" m={m} />
      <GuitarArt id="th" m={m} />
      {P.map(([x, y], s) => (
        <g key={s}>
          <line x1={x - 40} y1={y - 15} x2={-104} y2={y - 15} stroke="#10162f" stroke-width="1" />
          <text x={-108} y={y - 11} text-anchor="end" font-size="11" font-weight="700" fill="#10162f">{names[s]}</text>
        </g>
      ))}
    </svg>
  );
}
