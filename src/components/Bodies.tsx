import type { Archetype } from '../content/gear';

/** Simple front-view guitar silhouettes for the style finder. */
const BODY: Record<Archetype, string> = {
  s: 'M60 128c-30 0-46-22-40-48 4-18 18-24 20-36 2-14-10-26 2-36 10-8 22 2 26 10 4 8 10 12 18 10 6-2 6-14 16-16 12-2 16 12 12 22-4 12-10 20-6 34 6 22 22 26 18 46-4 22-36 14-66 14z',
  lp: 'M62 130c-32 0-48-18-44-44 2-16 16-26 16-40 0-20 8-34 26-34 10 0 14 8 22 8 10 0 12-14 22-12 10 2 8 16 2 28-6 12 0 24 4 40 6 30-14 54-48 54z',
  superstrat: 'M58 128c-30 0-44-24-38-50 4-18 20-22 20-36 0-16-14-30-2-38 12-6 20 6 26 14 6 6 14 8 22 4 8-6 10-22 22-20 12 4 6 22 0 34-6 12-8 22-2 36 8 20 16 30 10 44-8 18-28 12-58 12z',
  semi: 'M64 132c-34 0-52-20-48-46 2-14 14-22 14-34 0-14-6-26 6-36 12-8 24-2 28 6 4-8 16-14 28-6 12 10 6 22 6 36 0 12 12 20 14 34 4 26-14 46-48 46z',
  acoustic: 'M64 134c-34 0-52-18-48-44 2-16 16-22 16-34 0-12-10-18-8-30 2-14 16-22 40-22s38 8 40 22c2 12-8 18-8 30 0 12 14 18 16 34 4 26-14 44-48 44z',
};

export function BodyShape({ kind, size = 120 }: { kind: Archetype; size?: number }) {
  return (
    <svg viewBox="0 -40 128 180" width={size} aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <rect x="56" y="-40" width="16" height="74" rx="3" fill="var(--rosewood-2)" />
      <rect x="52" y="-48" width="24" height="16" rx="5" fill="var(--paint-dk)" />
      <path d={BODY[kind]} fill="var(--paint)" stroke="var(--ink)" stroke-width="3" />
      {kind === 'acoustic' && <circle cx="64" cy="58" r="15" fill="var(--ink)" />}
      {kind === 'semi' && <g stroke="var(--ink)" stroke-width="3" fill="none"><path d="M30 70c6-10 6-22 0-30M98 70c-6-10-6-22 0-30" /></g>}
      {(kind === 's' || kind === 'superstrat') && [44, 64, 84].map((y, i) => (
        <rect key={y} x="48" y={y} width="32" height={kind === 'superstrat' && i === 2 ? 14 : 8} rx="3" fill="#fff" stroke="var(--ink)" stroke-width="2" />
      ))}
      {(kind === 'lp' || kind === 'semi') && [48, 80].map((y) => <rect key={y} x="46" y={y} width="36" height="16" rx="4" fill="var(--ink)" />)}
      <rect x="54" y="104" width="20" height="6" rx="2" fill="var(--nickel)" stroke="var(--ink)" stroke-width="1.5" />
    </svg>
  );
}
