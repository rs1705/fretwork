import { CHORDS } from '../content/theory';

export function ChordDiagram({ chord, size = 150, showName = true }: { chord: string; size?: number; showName?: boolean }) {
  const c = CHORDS[chord];
  if (!c) return null;
  const fretted = c.frets.filter((f) => f > 0);
  const maxF = Math.max(...fretted, 1);
  const start = maxF > 4 ? Math.min(...fretted) : 1;
  const SX = 22, SY = 34, GAP = 20, ROWH = 24, ROWS = 4;
  const W = SX * 2 + GAP * 5;
  const H = SY + ROWH * ROWS + (showName ? 40 : 12);
  const sx = (s: number) => SX + s * GAP;
  const fy = (f: number) => SY + (f - start + 0.5) * ROWH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={size} role="img" aria-label={`${c.name} chord diagram`} style={{ display: 'block' }}>
      {start === 1
        ? <rect x={sx(0) - 1} y={SY - 6} width={GAP * 5 + 2} height="6" rx="1.5" fill="var(--ink)" />
        : <text x={sx(5) + 10} y={SY + ROWH * 0.65} font-size="12" font-weight="700" fill="var(--ink-2)">{start}fr</text>}
      {Array.from({ length: ROWS + 1 }, (_, i) => (
        <line key={`f${i}`} x1={sx(0)} x2={sx(5)} y1={SY + i * ROWH} y2={SY + i * ROWH} stroke="var(--line-2)" stroke-width="2" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <line key={`s${s}`} x1={sx(s)} x2={sx(s)} y1={SY} y2={SY + ROWS * ROWH} stroke="var(--ink-2)" stroke-width={2.4 - s * 0.2} />
      ))}
      {c.frets.map((f, s) => f <= 0 && (
        <text key={`o${s}`} x={sx(s)} y={SY - 13} text-anchor="middle" font-size="14" font-weight="800"
          fill={f < 0 ? 'var(--red)' : 'var(--ink)'}>{f < 0 ? '×' : '○'}</text>
      ))}
      {c.barre && (
        <rect x={sx(c.barre.from) - 9} y={fy(c.barre.fret) - 9} width={sx(c.barre.to) - sx(c.barre.from) + 18} height="18" rx="9" fill="var(--ink)" />
      )}
      {c.frets.map((f, s) => {
        if (f <= 0) return null;
        if (c.barre && f === c.barre.fret && s > c.barre.from && s < c.barre.to && c.fingers[s] === 1) return null;
        return (
          <g key={`d${s}`}>
            <circle cx={sx(s)} cy={fy(f)} r="9" fill="var(--ink)" />
            {c.fingers[s] > 0 && <text x={sx(s)} y={fy(f) + 4.5} text-anchor="middle" font-size="12" font-weight="800" fill="#fff">{c.fingers[s]}</text>}
          </g>
        );
      })}
      {showName && (
        <text x={W / 2} y={H - 8} text-anchor="middle" font-family="var(--display)" font-size="22" font-weight="900" fill="var(--ink)">{c.name}</text>
      )}
    </svg>
  );
}
