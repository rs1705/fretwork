import { NOTE_NAMES, fretMidi, pitchClass, type Pos } from '../content/theory';

interface Props {
  frets?: [number, number];
  marks?: Pos[];
  /** Pitch classes drawn as roots (filled blue). */
  roots?: number[];
  label?: 'note' | 'none';
  /** Interactive mode: tap a string at a fret. */
  onTap?: (p: Pos) => void;
  selected?: Pos[];
  right?: Pos[];
  wrong?: Pos[];
  /** Pulse this position (current target in a sequence). */
  now?: Pos;
  ariaLabel?: string;
}

const same = (a: Pos, b: Pos) => a.s === b.s && a.f === b.f;
const has = (list: Pos[] | undefined, p: Pos) => !!list?.some((q) => same(q, p));

const ROW = 30;
const TOP = 22;
const OPEN_W = 40;
const FRET_W = 64;
const INLAYS = [3, 5, 7, 9, 15, 17];

export function Fretboard({ frets = [0, 5], marks = [], roots, label = 'none', onTap, selected, right, wrong, now, ariaLabel }: Props) {
  const [a, b] = frets;
  const hasOpen = a === 0;
  const first = Math.max(1, a);
  const cols = b - first + 1;
  const boardX = hasOpen ? OPEN_W : 8;
  const W = boardX + cols * FRET_W + 8;
  const H = TOP + ROW * 5 + 34;
  const y = (s: number) => TOP + (5 - s) * ROW; // high e on top, like tab
  const fretX = (f: number) => (f === 0 ? OPEN_W / 2 : boardX + (f - first) * FRET_W + FRET_W / 2);
  const wireX = (i: number) => boardX + i * FRET_W;

  const cells: Pos[] = [];
  for (let s = 0; s < 6; s++) {
    if (hasOpen) cells.push({ s, f: 0 });
    for (let f = first; f <= b; f++) cells.push({ s, f });
  }

  const dot = (p: Pos) => {
    const pc = pitchClass(fretMidi(p.s, p.f));
    const isRoot = roots?.includes(pc);
    const st = has(right, p) ? 'right' : has(wrong, p) ? 'wrong' : has(selected, p) ? 'sel' : isRoot ? 'root' : 'mark';
    const fill = { right: 'var(--green)', wrong: 'var(--red)', sel: 'var(--blue)', root: 'var(--blue)', mark: 'var(--pearl)' }[st];
    const text = st === 'mark' ? 'var(--ink)' : '#fff';
    return (
      <g key={`d${p.s}-${p.f}`} transform={`translate(${fretX(p.f)} ${y(p.s)})`} pointer-events="none">
        {now && same(now, p) && <circle r="17" fill="none" stroke="var(--amber)" stroke-width="4" class="nowring" />}
        <circle r="12.5" fill={fill} stroke={st === 'mark' ? 'var(--ink)' : 'none'} stroke-width="2" />
        {label === 'note' && (
          <text y="4.5" text-anchor="middle" font-size="12" font-weight="800" fill={text} font-family="var(--display)">
            {NOTE_NAMES[pc]}
          </text>
        )}
      </g>
    );
  };

  const shown = [...marks, ...(selected ?? []), ...(right ?? []), ...(wrong ?? [])].filter(
    (p, i, arr) => arr.findIndex((q) => same(p, q)) === i && p.f >= a && p.f <= b,
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: `${W * 1.25}px`, display: 'block', margin: '0 auto', touchAction: 'manipulation' }}
      role={onTap ? 'group' : 'img'} aria-label={ariaLabel ?? 'Fretboard'}>
      <defs>
        <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="var(--rosewood-2)" /><stop offset="1" stop-color="var(--rosewood)" />
        </linearGradient>
      </defs>
      <rect x={boardX} y={TOP - 14} width={cols * FRET_W} height={ROW * 5 + 28} rx="4" fill="url(#wood)" />
      {INLAYS.filter((f) => f >= first && f <= b).map((f) => (
        <circle key={f} cx={fretX(f)} cy={TOP + ROW * 2.5} r="6" fill="var(--pearl)" opacity=".55" />
      ))}
      {[12].filter((f) => f >= first && f <= b).map((f) => (
        <g key="12" fill="var(--pearl)" opacity=".55"><circle cx={fretX(f)} cy={TOP + ROW * 1.5} r="6" /><circle cx={fretX(f)} cy={TOP + ROW * 3.5} r="6" /></g>
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <rect key={i} x={wireX(i) - (i === 0 && hasOpen ? 3 : 1.5)} y={TOP - 14} width={i === 0 && hasOpen ? 6 : 3} height={ROW * 5 + 28}
          fill={i === 0 && hasOpen ? 'var(--pearl)' : 'var(--nickel)'} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <line key={s} x1={hasOpen ? 4 : boardX} x2={W - 4} y1={y(s)} y2={y(s)}
          stroke={s < 3 ? '#b9a47a' : '#d6dade'} stroke-width={3.4 - s * 0.45} />
      ))}
      {Array.from({ length: cols }, (_, i) => first + i).map((f) => (
        <text key={f} x={fretX(f)} y={H - 6} text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink-3)">{f}</text>
      ))}
      {hasOpen && <text x={OPEN_W / 2} y={H - 6} text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink-3)">open</text>}
      {shown.map(dot)}
      {onTap && cells.map((p) => (
        <rect key={`t${p.s}-${p.f}`} x={p.f === 0 ? 0 : boardX + (p.f - first) * FRET_W} y={y(p.s) - ROW / 2}
          width={p.f === 0 ? OPEN_W : FRET_W} height={ROW} fill="transparent" style={{ cursor: 'pointer' }}
          role="button" tabIndex={0}
          aria-label={`${['low E', 'A', 'D', 'G', 'B', 'high e'][p.s]} string, ${p.f === 0 ? 'open' : `fret ${p.f}`}`}
          onClick={() => onTap(p)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(p); } }} />
      ))}
    </svg>
  );
}
