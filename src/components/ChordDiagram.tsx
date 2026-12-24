import { CHORDS, NOTE_NAMES, fretMidi, pitchClass, rootOf } from '../content/theory';

export { rootOf };

const NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];

/**
 * A standard chord box: strings run top to bottom (low E on the left), the thick bar is the nut.
 * Dots show which finger to use; the root note is drawn in the accent colour.
 */
export function ChordDiagram({ chord, size = 170, showName = true, notes = true }: { chord: string; size?: number; showName?: boolean; notes?: boolean }) {
  const c = CHORDS[chord];
  if (!c) return null;
  const root = rootOf(c.name);
  const fretted = c.frets.filter((f) => f > 0);
  const maxF = Math.max(...fretted, 1);
  const start = maxF > 4 ? Math.min(...fretted) : 1;
  const SX = 34, GAP = 26, ROWH = 32, ROWS = 4;
  const SY = showName ? 64 : 34;
  const W = SX * 2 + GAP * 5;
  const H = SY + ROWH * ROWS + (notes ? 52 : 26);
  const sx = (s: number) => SX + s * GAP;
  const fy = (f: number) => SY + (f - start + 0.55) * ROWH;
  const isRoot = (s: number) => c.frets[s] >= 0 && pitchClass(fretMidi(s, c.frets[s])) === root;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={size} class="chordbox" role="img"
      aria-label={`${c.name} chord: ${c.frets.map((f, s) => `${NAMES[s]} ${f < 0 ? 'muted' : f === 0 ? 'open' : `fret ${f} finger ${c.fingers[s]}`}`).join(', ')}`}>
      {showName && <text x={W / 2} y="28" text-anchor="middle" font-family="var(--display)" font-size="28" font-weight="800" fill="#10162f">{c.name}</text>}
      {/* Open / muted markers */}
      {c.frets.map((f, s) => f <= 0 && (
        f < 0
          ? <path key={`o${s}`} d={`M${sx(s) - 6} ${SY - 20} l12 12 m0 -12 l-12 12`} stroke="#9aa1b8" stroke-width="2.6" stroke-linecap="round" />
          : <circle key={`o${s}`} cx={sx(s)} cy={SY - 14} r="6.5" fill="none" stroke={isRoot(s) ? 'var(--root)' : '#10162f'} stroke-width="2.4" />
      ))}
      {/* Frets and nut */}
      {Array.from({ length: ROWS + 1 }, (_, i) => (
        <line key={`f${i}`} x1={sx(0)} x2={sx(5)} y1={SY + i * ROWH} y2={SY + i * ROWH} stroke="#b9bfd0" stroke-width="2" />
      ))}
      {start === 1
        ? <rect x={sx(0) - 2} y={SY - 6} width={GAP * 5 + 4} height="7" rx="1.5" fill="#10162f" />
        : <text x={sx(0) - 12} y={SY + ROWH * 0.68} text-anchor="end" font-size="15" font-weight="700" fill="#10162f">{start}fr</text>}
      {/* Strings, thicker on the bass side */}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <line key={`s${s}`} x1={sx(s)} x2={sx(s)} y1={SY} y2={SY + ROWS * ROWH} stroke="#565e7a" stroke-width={2.6 - s * 0.3} />
      ))}
      {c.barre && (
        <g>
          <rect x={sx(c.barre.from) - 12} y={fy(c.barre.fret) - 12} width={sx(c.barre.to) - sx(c.barre.from) + 24} height="24" rx="12" fill="#10162f" />
          <text x={(sx(c.barre.from) + sx(c.barre.to)) / 2} y={fy(c.barre.fret) + 5.4} text-anchor="middle" font-size="15" font-weight="700" fill="#fff">1</text>
        </g>
      )}
      {c.frets.map((f, s) => {
        if (f <= 0) return null;
        const underBarre = c.barre && f === c.barre.fret && s >= c.barre.from && s <= c.barre.to && c.fingers[s] === 1;
        if (underBarre) return null;
        return (
          <g key={`d${s}`}>
            <circle cx={sx(s)} cy={fy(f)} r="12" fill={isRoot(s) ? 'var(--root)' : '#10162f'} />
            {c.fingers[s] > 0 && <text x={sx(s)} y={fy(f) + 5.4} text-anchor="middle" font-size="15" font-weight="700" fill="#fff">{c.fingers[s]}</text>}
          </g>
        );
      })}
      {/* String names and the note each string sounds */}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <g key={`n${s}`}>
          <text x={sx(s)} y={SY + ROWS * ROWH + 20} text-anchor="middle" font-size="13" fill="#6b7393">{NAMES[s]}</text>
          {notes && (
            <text x={sx(s)} y={SY + ROWS * ROWH + 42} text-anchor="middle" font-size="14" font-weight="700"
              fill={c.frets[s] < 0 ? '#b9bfd0' : isRoot(s) ? 'var(--root)' : '#10162f'}>
              {c.frets[s] < 0 ? '–' : NOTE_NAMES[pitchClass(fretMidi(s, c.frets[s]))]}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
