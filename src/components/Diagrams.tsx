import type { GuitarPart } from '../content/types';
import type { Pos } from '../content/theory';

// ---------- Tab ----------
export function Tab({ notes }: { notes: (Pos & { tech?: string })[] }) {
  const COL = 46, PAD = 34, ROW = 20;
  const W = PAD + notes.length * COL + 16;
  const H = ROW * 5 + 30;
  const y = (s: number) => 15 + (5 - s) * ROW;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: `${Math.min(W * 1.3, 560)}px`, display: 'block', margin: '0 auto' }}
      role="img" aria-label="Guitar tab">
      {['e', 'B', 'G', 'D', 'A', 'E'].map((n, i) => (
        <g key={n + i}>
          <text x="6" y={15 + i * ROW + 5} font-size="13" font-weight="700" fill="var(--ink-3)">{n}</text>
          <line x1={PAD - 10} x2={W - 6} y1={15 + i * ROW} y2={15 + i * ROW} stroke="var(--line-2)" stroke-width="1.6" />
        </g>
      ))}
      {notes.map((n, i) => {
        const x = PAD + i * COL + COL / 2;
        return (
          <g key={i}>
            {n.tech && (
              <text x={x - COL / 2} y={y(n.s) + 5} text-anchor="middle" font-size="14" font-style="italic" font-weight="700" fill="var(--red-dk)">
                {n.tech.startsWith('b') ? '' : n.tech}
              </text>
            )}
            <rect x={x - 13} y={y(n.s) - 10} width="26" height="20" rx="5" fill="var(--paper)" />
            <text x={x} y={y(n.s) + 5.5} text-anchor="middle" font-family="var(--display)" font-size="16" font-weight="900" fill="var(--ink)">{n.f}</text>
            {n.tech?.startsWith('b') && (
              <g>
                <path d={`M${x + 12} ${y(n.s)} q 12 0 14 -${12 + (5 - n.s) * 0}`} stroke="var(--red-dk)" stroke-width="2" fill="none" />
                <text x={x + 28} y={y(n.s) - 16} font-size="12" font-weight="800" fill="var(--red-dk)">full</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Guitar parts ----------
const PART_LABEL: Record<GuitarPart, string> = {
  headstock: 'Headstock', tuners: 'Tuners', nut: 'Nut', neck: 'Neck', frets: 'Frets', body: 'Body',
  pickups: 'Pickups', bridge: 'Bridge', knobs: 'Volume & tone', selector: 'Pickup selector', jack: 'Output jack',
};

export function GuitarDiagram({ highlight }: { highlight?: GuitarPart }) {
  const hi = (p: GuitarPart) => highlight === p;
  const col = (p: GuitarPart, base: string) => (hi(p) ? 'var(--amber)' : base);
  const labels = !highlight;
  const tag = (p: GuitarPart, x: number, y: number, lx: number, ly: number) =>
    labels && (
      <g key={p}>
        <line x1={x} y1={y} x2={lx} y2={ly} stroke="var(--ink-3)" stroke-width="1.5" />
        <circle cx={x} cy={y} r="3.5" fill="var(--ink)" />
        <text x={lx} y={ly + (ly < y ? -6 : 16)} text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">{PART_LABEL[p]}</text>
      </g>
    );
  return (
    <svg viewBox="0 0 680 270" width="100%" role="img" style={{ display: 'block', maxWidth: '640px', margin: '0 auto' }}
      aria-label={highlight ? `Electric guitar with the ${PART_LABEL[highlight].toLowerCase()} highlighted` : 'Electric guitar with its parts labelled'}>
      <g transform="translate(0 15)">
        {/* body */}
        <path d="M70 48C128 18 205 36 252 66c30-12 66-22 82-4 12 18-30 38-30 58s42 40 30 58c-16 18-52 8-82-4-47 30-124 48-182 18C16 170 16 76 70 48z"
          fill={col('body', 'var(--blue)')} stroke="var(--ink)" stroke-width="3" />
        {/* pickguard */}
        <path d="M120 80c40-14 110-6 150 22v36c-40 28-110 36-150 22-22-20-22-60 0-80z" fill="#fff" opacity={hi('body') ? 0.4 : 0.92} />
        {/* neck + frets */}
        <rect x="290" y="106" width="290" height="28" fill={col('neck', 'var(--rosewood-2)')} stroke="var(--ink)" stroke-width="3" />
        {[330, 366, 398, 427, 453, 477, 499, 519, 538, 556].map((x) => (
          <line key={x} x1={x} x2={x} y1="107" y2="133" stroke={col('frets', 'var(--nickel)')} stroke-width={hi('frets') ? 4 : 2.5} />
        ))}
        {/* nut */}
        <rect x="578" y="104" width="8" height="32" fill={col('nut', 'var(--pearl)')} stroke="var(--ink)" stroke-width="2" />
        {/* headstock */}
        <path d="M586 100l60-16c14-4 22 4 20 14l-6 30c-2 9-10 14-20 12l-54-6z" fill={col('headstock', 'var(--blue)')} stroke="var(--ink)" stroke-width="3" />
        {[600, 614, 628, 642, 655].map((x, i) => (
          <circle key={x} cx={x} cy={96 - i * 2.6} r="6" fill={col('tuners', 'var(--nickel)')} stroke="var(--ink)" stroke-width="2" />
        ))}
        {/* strings */}
        {[0, 1, 2, 3, 4, 5].map((s) => (
          <line key={s} x1="96" x2="600" y1={110 + s * 4} y2={110 + s * 4 - (s * 0.8)} stroke="#eef1f3" stroke-width="1.2" opacity=".9" />
        ))}
        {/* pickups */}
        {[160, 222].map((x) => (
          <rect key={x} x={x} y="100" width="26" height="42" rx="5" fill={col('pickups', 'var(--ink)')} stroke="var(--ink)" stroke-width="2" />
        ))}
        {/* bridge */}
        <rect x="96" y="102" width="22" height="38" rx="4" fill={col('bridge', 'var(--nickel)')} stroke="var(--ink)" stroke-width="2" />
        {/* knobs */}
        {[[120, 178], [152, 190]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="10" fill={col('knobs', 'var(--pearl)')} stroke="var(--ink)" stroke-width="2.5" />
        ))}
        {/* selector */}
        <rect x="236" y="70" width="16" height="10" rx="3" fill={col('selector', 'var(--ink)')} />
        {/* jack */}
        <circle cx="60" cy="176" r="9" fill={col('jack', 'var(--nickel)')} stroke="var(--ink)" stroke-width="2.5" />
        {highlight && (() => {
          const at: Record<GuitarPart, [number, number, number]> = {
            headstock: [628, 112, 48], tuners: [628, 92, 40], nut: [582, 120, 26], neck: [430, 120, 60], frets: [440, 120, 56],
            body: [190, 120, 120], pickups: [204, 121, 52], bridge: [107, 121, 30], knobs: [136, 184, 34], selector: [244, 75, 22], jack: [60, 176, 22],
          };
          const [x, y, r] = at[highlight];
          return <circle cx={x} cy={y} r={r} fill="none" stroke="var(--amber-dk)" stroke-width="4" stroke-dasharray="8 7" />;
        })()}
        {tag('headstock', 640, 128, 640, 210)}
        {tag('tuners', 614, 92, 600, 20)}
        {tag('nut', 582, 134, 560, 210)}
        {tag('frets', 450, 107, 450, 20)}
        {tag('neck', 380, 134, 380, 210)}
        {tag('pickups', 210, 100, 220, 20)}
        {tag('bridge', 107, 102, 92, 20)}
        {tag('knobs', 152, 200, 170, 245)}
        {tag('jack', 52, 182, 40, 245)}
      </g>
    </svg>
  );
}

// ---------- Fretting hand ----------
export function HandDiagram() {
  const fingers: [number, number, number, string][] = [
    // x, top y, height, label
    [96, 30, 92, 'Index'], [134, 14, 108, 'Middle'], [172, 24, 98, 'Ring'], [208, 50, 74, 'Pinky'],
  ];
  return (
    <svg viewBox="0 0 300 240" width="220" role="img" aria-label="Fretting hand: index is 1, middle 2, ring 3, pinky 4, thumb T"
      style={{ display: 'block', margin: '0 auto' }}>
      <path d="M80 112h150c8 0 12 6 12 14l-6 60c-3 28-30 44-64 44h-30c-34 0-56-18-62-50l-6-44c-2-14 0-24 6-24z" fill="var(--amber-tint)" stroke="var(--ink)" stroke-width="3" />
      <path d="M78 150c-20-6-42-24-48-42-4-12 8-20 18-12l34 30" fill="var(--amber-tint)" stroke="var(--ink)" stroke-width="3" />
      {fingers.map(([x, y, h], i) => (
        <g key={i}>
          <rect x={x - 16} y={y} width="32" height={h + 20} rx="16" fill="var(--amber-tint)" stroke="var(--ink)" stroke-width="3" />
          <circle cx={x} cy={y + 18} r="13" fill="var(--blue)" />
          <text x={x} y={y + 24} text-anchor="middle" font-family="var(--display)" font-size="17" font-weight="900" fill="#fff">{i + 1}</text>
        </g>
      ))}
      <circle cx="42" cy="104" r="13" fill="var(--ink)" />
      <text x="42" y="110" text-anchor="middle" font-family="var(--display)" font-size="16" font-weight="900" fill="#fff">T</text>
    </svg>
  );
}
