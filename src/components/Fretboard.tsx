import { NOTE_NAMES, fretMidi, pitchClass, type Pos } from '../content/theory';

/** A dot on the board. finger: 1–4 (T for thumb is not used on the board). */
export type Mark = Pos & { finger?: number; text?: string };

interface Props {
  frets?: [number, number];
  marks?: Mark[];
  /** Pitch classes drawn as roots. */
  roots?: number[];
  /** What to print in each dot. */
  label?: 'note' | 'none' | 'finger';
  /** Strings to mute with an × at the nut. */
  muted?: number[];
  /** Strings to emphasise (e.g. "this is the A string"). */
  strings?: number[];
  onTap?: (p: Pos) => void;
  selected?: Pos[];
  right?: Pos[];
  wrong?: Pos[];
  now?: Pos;
  ariaLabel?: string;
}

const same = (a: Pos, b: Pos) => a.s === b.s && a.f === b.f;
const has = (list: Pos[] | undefined, p: Pos) => !!list?.some((q) => same(q, p));

export const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];
const ROW = 34;
const TOP = 26;
const LABEL_W = 46;
const OPEN_W = 46;
const BASE_FRET_W = 82;
const INLAYS = [3, 5, 7, 9, 15, 17, 19, 21];
const GAUGE = [3.2, 2.7, 2.2, 1.6, 1.25, 1];

export function Fretboard({
  frets = [0, 5], marks = [], roots, label = 'none', muted = [], strings = [], onTap, selected, right, wrong, now, ariaLabel,
}: Props) {
  const [a, b] = frets;
  const hasOpen = a === 0;
  const first = Math.max(1, a);
  const cols = b - first + 1;
  // Real fret spacing shrinks by 2^(1/12) per fret; keep the first column at the base width.
  const widths = Array.from({ length: cols }, (_, i) => BASE_FRET_W * Math.pow(2, -i / 12 / 1.6));
  const boardX = LABEL_W + (hasOpen ? OPEN_W : 6);
  const wireX = (i: number) => boardX + widths.slice(0, i).reduce((s, w) => s + w, 0);
  const boardW = wireX(cols) - boardX;
  const W = boardX + boardW + 10;
  const boardTop = TOP;
  const boardH = ROW * 5 + 24;
  const H = boardTop + boardH + 30;
  const y = (s: number) => boardTop + 12 + (5 - s) * ROW; // high e on top, like tab
  // Dots sit just behind the fret wire, where the finger should press.
  const fretX = (f: number) => (f === 0 ? LABEL_W + OPEN_W / 2 - 2 : wireX(f - first) + widths[f - first] * 0.58);
  const centreX = (f: number) => (f === 0 ? LABEL_W + OPEN_W / 2 : wireX(f - first) + widths[f - first] / 2);

  const cells: Pos[] = [];
  for (let s = 0; s < 6; s++) {
    if (hasOpen) cells.push({ s, f: 0 });
    for (let f = first; f <= b; f++) cells.push({ s, f });
  }

  const shown: Mark[] = [...marks, ...(selected ?? []), ...(right ?? []), ...(wrong ?? [])].filter(
    (p, i, arr) => arr.findIndex((q) => same(p, q)) === i && p.f >= a && p.f <= b,
  );

  const dot = (p: Mark) => {
    const pc = pitchClass(fretMidi(p.s, p.f));
    const isRoot = !!roots?.includes(pc);
    const st = has(right, p) ? 'right' : has(wrong, p) ? 'wrong' : has(selected, p) ? 'sel' : isRoot ? 'root' : 'mark';
    const fill = { right: 'var(--green)', wrong: 'var(--red)', sel: 'var(--blue)', root: 'var(--root)', mark: '#10162f' }[st];
    const text = label === 'finger' ? (p.finger ? String(p.finger) : '') : label === 'note' ? NOTE_NAMES[pc] : p.text ?? '';
    const cx = fretX(p.f);
    if (p.f === 0) {
      // Open string: a ring at the nut.
      return (
        <g key={`d${p.s}-${p.f}`} transform={`translate(${cx} ${y(p.s)})`} pointer-events="none">
          {now && same(now, p) && <circle r="19" fill="none" stroke="var(--amber)" stroke-width="4" class="nowring" />}
          <circle r="13" fill={st === 'mark' || st === 'root' ? '#fff' : fill} stroke={st === 'mark' ? '#10162f' : fill} stroke-width={st === 'root' ? 3.2 : 2.5} />
          {label === 'note' && <text y="5" text-anchor="middle" font-size="13" font-weight="700" fill={st === 'mark' ? '#10162f' : st === 'root' ? 'var(--root)' : '#fff'}>{NOTE_NAMES[pc]}</text>}
        </g>
      );
    }
    return (
      <g key={`d${p.s}-${p.f}`} transform={`translate(${cx} ${y(p.s)})`} pointer-events="none">
        {now && same(now, p) && <circle r="20" fill="none" stroke="var(--amber)" stroke-width="4" class="nowring" />}
        <circle r="14" fill="#000" opacity=".35" transform="translate(0 1.6)" />
        <circle r="14" fill={fill} stroke="#fff" stroke-width="1.6" />
        {text && <text y="5.2" text-anchor="middle" font-size={text.length > 1 ? 12 : 15} font-weight="700" fill="#fff">{text}</text>}
      </g>
    );
  };

  const minPx = Math.round(W * 0.62);
  return (
    <div class="fb-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} class="fretboard" style={{ minWidth: `${Math.min(minPx, 9999)}px` }}
        role={onTap ? 'group' : 'img'} aria-label={ariaLabel ?? describe(shown, label)}>
        <defs>
          <linearGradient id="fb-wood" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stop-color="#4a2d1d" /><stop offset=".5" stop-color="#3a2216" /><stop offset="1" stop-color="#2c190f" />
          </linearGradient>
          <linearGradient id="fb-fret" x1="0" x2="1">
            <stop offset="0" stop-color="#8d949b" /><stop offset=".45" stop-color="#f4f6f8" /><stop offset="1" stop-color="#8d949b" />
          </linearGradient>
          <pattern id="fb-wound" width="3" height="4" patternUnits="userSpaceOnUse">
            <rect width="3" height="4" fill="#cbbd9f" /><rect width="1.2" height="4" fill="#9c8f74" />
          </pattern>
        </defs>
        {/* String names and numbers */}
        {[0, 1, 2, 3, 4, 5].map((s) => (
          <g key={`n${s}`}>
            <text x={LABEL_W - 26} y={y(s) + 5.5} text-anchor="middle" font-size="16" font-weight="700"
              fill={strings.includes(s) ? 'var(--hl)' : '#10162f'}>{STRING_NAMES[s]}</text>
            <text x={LABEL_W - 9} y={y(s) + 5} text-anchor="middle" font-size="11" fill="#6b7393">{6 - s}</text>
          </g>
        ))}
        {/* Board */}
        <rect x={boardX} y={boardTop} width={boardW} height={boardH} fill="url(#fb-wood)" />
        {[0.18, 0.4, 0.63, 0.82].map((k, i) => (
          <path key={i} d={`M${boardX} ${boardTop + boardH * k} C${boardX + boardW * 0.3} ${boardTop + boardH * (k + 0.03)} ${boardX + boardW * 0.7} ${boardTop + boardH * (k - 0.03)} ${boardX + boardW} ${boardTop + boardH * k}`}
            stroke="#5b3a26" stroke-width="1" fill="none" opacity=".5" />
        ))}
        <rect x={boardX} y={boardTop} width={boardW} height="2" fill="#6e4a33" />
        <rect x={boardX} y={boardTop + boardH - 2} width={boardW} height="2" fill="#1c0f08" />
        {/* Inlays */}
        {INLAYS.filter((f) => f >= first && f <= b).map((f) => (
          <circle key={f} cx={centreX(f)} cy={boardTop + boardH / 2} r="7" fill="#efe8da" opacity=".9" />
        ))}
        {[12].filter((f) => f >= first && f <= b).map((f) => (
          <g key="12" fill="#efe8da" opacity=".9">
            <circle cx={centreX(f)} cy={boardTop + 12 + ROW * 1.5} r="7" /><circle cx={centreX(f)} cy={boardTop + 12 + ROW * 3.5} r="7" />
          </g>
        ))}
        {/* Nut or the first fret of the window */}
        {hasOpen
          ? <rect x={boardX - 7} y={boardTop - 3} width="8" height={boardH + 6} rx="1.5" fill="#f1ead8" stroke="#b9ab89" stroke-width="1" />
          : <rect x={boardX - 2} y={boardTop} width="4" height={boardH} fill="url(#fb-fret)" />}
        {Array.from({ length: cols }, (_, i) => (
          <rect key={i} x={wireX(i + 1) - 2.2} y={boardTop} width="4.4" height={boardH} fill="url(#fb-fret)" />
        ))}
        {/* Strings */}
        {[0, 1, 2, 3, 4, 5].map((s) => {
          const x1 = hasOpen ? LABEL_W + 4 : boardX;
          const hl = strings.includes(s);
          return (
            <g key={s}>
              <rect x={x1} y={y(s) - GAUGE[s] / 2 + 1.4} width={W - x1 - 4} height={GAUGE[s]} fill="#000" opacity=".45" />
              <rect x={x1} y={y(s) - GAUGE[s] / 2} width={W - x1 - 4} height={GAUGE[s]}
                fill={hl ? 'var(--hl)' : s < 3 ? 'url(#fb-wound)' : '#e9edf1'} />
            </g>
          );
        })}
        {/* Muted strings */}
        {hasOpen && muted.map((s) => (
          <g key={`x${s}`} transform={`translate(${LABEL_W + OPEN_W / 2 - 2} ${y(s)})`} stroke="var(--red)" stroke-width="3" stroke-linecap="round">
            <circle r="12" fill="#fff" stroke="none" />
            <path d="M-6 -6 L6 6 M6 -6 L-6 6" />
          </g>
        ))}
        {/* Fret numbers */}
        {Array.from({ length: cols }, (_, i) => first + i).map((f) => (
          <text key={f} x={centreX(f)} y={H - 8} text-anchor="middle" font-size="14" font-weight={INLAYS.includes(f) || f === 12 ? 700 : 500} fill="#4b5375">{f}</text>
        ))}
        {hasOpen && <text x={LABEL_W + OPEN_W / 2} y={H - 8} text-anchor="middle" font-size="12" fill="#6b7393">open</text>}
        {shown.map(dot)}
        {onTap && cells.map((p) => {
          const x = p.f === 0 ? LABEL_W : wireX(p.f - first);
          const w = p.f === 0 ? OPEN_W : widths[p.f - first];
          return (
            <rect key={`t${p.s}-${p.f}`} x={x} y={y(p.s) - ROW / 2} width={w} height={ROW} fill="transparent" style={{ cursor: 'pointer' }}
              role="button" tabIndex={0}
              aria-label={`${['low E', 'A', 'D', 'G', 'B', 'high e'][p.s]} string, ${p.f === 0 ? 'open' : `fret ${p.f}`}`}
              onClick={() => onTap(p)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(p); } }} />
          );
        })}
      </svg>
    </div>
  );
}

function describe(marks: Mark[], label: string) {
  if (!marks.length) return 'Fretboard';
  const names = ['low E', 'A', 'D', 'G', 'B', 'high e'];
  return `Fretboard: ${marks.map((m) => `${names[m.s]} string ${m.f === 0 ? 'open' : `fret ${m.f}`}${label === 'finger' && m.finger ? ` with finger ${m.finger}` : ''}`).join('; ')}`;
}
