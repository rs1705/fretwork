// The S-style guitar with numbered callouts (labels) or a highlighted part (quizzes).
import { GuitarArt, GuitarDefs, MODELS, boardEnd, fretY, headstockPath, neckHalf, posts, saddleY, stringX } from './Guitars';
import { smooth } from './geometry';

export type Part =
  | 'headstock' | 'tuners' | 'nut' | 'fretboard' | 'frets' | 'inlays' | 'body' | 'pickups' | 'selector'
  | 'volume' | 'tone' | 'bridge' | 'trem' | 'jack' | 'strap' | 'strings' | 'pickguard' | 'neck';

export const PART_INFO: Record<Part, { name: string; what: string }> = {
  headstock: { name: 'Headstock', what: 'The top of the guitar. Holds the tuners.' },
  tuners: { name: 'Tuners (machine heads)', what: 'Turn one to tighten or loosen a string — that is how you tune.' },
  nut: { name: 'Nut', what: 'The grooved strip the strings pass over at the top of the neck. Open strings ring from here.' },
  neck: { name: 'Neck', what: 'The long wooden part your fretting hand holds.' },
  fretboard: { name: 'Fretboard', what: 'The playing surface of the neck. You press strings down onto it.' },
  frets: { name: 'Frets', what: 'Metal strips across the fretboard. Pressing just behind one shortens the string and raises the note.' },
  inlays: { name: 'Fret markers', what: 'Dots at frets 3, 5, 7, 9 and 12 (double) so you can find your place quickly.' },
  body: { name: 'Body', what: 'Holds the pickups, bridge and controls. Rests against you when you play.' },
  pickguard: { name: 'Pickguard', what: 'Protects the finish from your pick. The pickups and controls are mounted on it.' },
  pickups: { name: 'Pickups', what: 'Magnets wrapped in wire. They turn string vibration into the signal your amp makes loud.' },
  selector: { name: 'Pickup selector', what: 'Chooses which pickups you hear: toward the neck is warmer, toward the bridge is brighter.' },
  volume: { name: 'Volume knob', what: 'How much signal the guitar sends to the amp. Keep it on 10 while you learn.' },
  tone: { name: 'Tone knobs', what: 'Roll them down to soften the bright treble. Start on 10.' },
  bridge: { name: 'Bridge and saddles', what: 'Anchors the strings at the body end. Each saddle sets one string’s length and height.' },
  trem: { name: 'Tremolo arm', what: 'Pushing it slackens the strings for a wavering pitch. Optional — leave it out at first.' },
  jack: { name: 'Output jack', what: 'Plug your cable in here. The other end goes into the amp’s input.' },
  strap: { name: 'Strap buttons', what: 'Your strap hooks onto these, one on the horn and one at the bottom.' },
  strings: { name: 'Strings', what: 'Six strings. The thickest (6th) is low E, the thinnest (1st) is high e.' },
};

const m = MODELS.s;
const SY = saddleY(m);
const mid = (n: number) => (fretY(m, n - 1) + fretY(m, n)) / 2;
const BODY_D = smooth(m.body) + m.bodyClose;

/** Where each part's leader line points. */
const ANCHOR: Record<Part, [number, number]> = {
  headstock: [30, 100],
  tuners: [-44, 124],
  nut: [-10, 197],
  neck: [-24, 300],
  fretboard: [8, 330],
  frets: [10, fretY(m, 4)],
  inlays: [0, mid(7)],
  body: [-132, 900],
  pickguard: [-60, 770],
  pickups: [-36, m.pickups[1].y],
  selector: [m.switch!.x, m.switch!.y],
  volume: [m.knobs[0][0], m.knobs[0][1]],
  tone: [m.knobs[1][0], m.knobs[1][1]],
  bridge: [-24, SY + 12],
  trem: [74, SY - 62],
  jack: [m.jack!.x, m.jack!.y],
  strap: [m.strap[0][0], m.strap[0][1]],
  strings: [stringX(m, 0, 470), 470],
};
/** Which side the label sits on. */
const SIDE: Record<Part, -1 | 1> = {
  headstock: 1, tuners: -1, nut: 1, neck: -1, fretboard: 1, frets: 1, inlays: 1, body: -1, pickguard: -1,
  pickups: -1, selector: 1, volume: 1, tone: 1, bridge: 1, trem: 1, jack: 1, strap: -1, strings: -1,
};

function Hot({ part }: { part: Part }) {
  const P = posts(m);
  const be = boardEnd(m);
  const st = { fill: 'rgba(255, 46, 99, .16)', stroke: 'var(--hl)', 'stroke-width': 4, class: 'hot' } as const;
  switch (part) {
    case 'headstock': return <path d={headstockPath(m)} {...st} />;
    case 'tuners': return <g>{P.map(([x, y], i) => <circle key={i} cx={x - 21} cy={y - 14} r="12" {...st} />)}</g>;
    case 'nut': return <rect x="-27" y={m.nutY - 10} width="54" height="16" rx="5" {...st} />;
    case 'neck':
    case 'fretboard': return <path d={`M${-neckHalf(m, m.nutY)} ${m.nutY} L${-neckHalf(m, be)} ${be} L${neckHalf(m, be)} ${be} L${neckHalf(m, m.nutY)} ${m.nutY}Z`} {...st} />;
    case 'frets': return <g>{[3, 4, 5].map((n) => <line key={n} x1={-neckHalf(m, fretY(m, n)) - 6} x2={neckHalf(m, fretY(m, n)) + 6} y1={fretY(m, n)} y2={fretY(m, n)} stroke="var(--hl)" stroke-width="5" class="hot" />)}</g>;
    case 'inlays': return <g>{[3, 5, 7, 9].map((n) => <circle key={n} cy={mid(n)} r="9" {...st} />)}<circle cx="-11" cy={mid(12)} r="9" {...st} /><circle cx="11" cy={mid(12)} r="9" {...st} /></g>;
    case 'body': return <path d={BODY_D} {...st} />;
    case 'pickguard': return <path d={m.guard!.d} {...st} />;
    case 'pickups': return <g>{m.pickups.map((p, i) => <rect key={i} x="-42" y={p.y - 15} width="84" height="30" rx="15" transform={`rotate(${p.angle ?? 0} 0 ${p.y})`} {...st} />)}</g>;
    case 'selector': return <circle cx={m.switch!.x} cy={m.switch!.y} r="20" {...st} />;
    case 'volume': return <circle cx={m.knobs[0][0]} cy={m.knobs[0][1]} r="19" {...st} />;
    case 'tone': return <g>{m.knobs.slice(1).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="19" {...st} />)}</g>;
    case 'bridge': return <rect x="-42" y={SY - 19} width="88" height="52" rx="9" {...st} />;
    case 'trem': return <path d={`M36 ${SY + 20} C46 ${SY + 4} 70 ${SY - 50} 84 ${SY - 88}`} fill="none" stroke="var(--hl)" stroke-width="10" stroke-linecap="round" opacity=".7" class="hot" />;
    case 'jack': return <ellipse cx={m.jack!.x} cy={m.jack!.y} rx="36" ry="18" transform={`rotate(${m.jack!.angle} ${m.jack!.x} ${m.jack!.y})`} {...st} />;
    case 'strap': return <g>{m.strap.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" {...st} />)}</g>;
    case 'strings': return <g>{[0, 1, 2, 3, 4, 5].map((s) => <line key={s} x1={stringX(m, s, m.nutY)} y1={m.nutY} x2={stringX(m, s, SY)} y2={SY} stroke="var(--hl)" stroke-width="3" class="hot" />)}</g>;
  }
}

export type AnatomyView = 'full' | 'headstock' | 'body';
const VIEWS: Record<AnatomyView, [number, number, number, number]> = {
  full: [-215, -6, 430, 1010],
  headstock: [-110, -4, 220, 290],
  body: [-215, 500, 430, 505],
};

/**
 * labels: parts to number (legend rendered below as text).
 * highlight: a single part to ring, for "what is this?" questions.
 */
const anchorIn = (view: AnatomyView, p: Part): [number, number] => (view === 'headstock' && p === 'strings' ? [stringX(m, 1, 246), 246] : ANCHOR[p]);
const sideIn = (view: AnatomyView, p: Part): -1 | 1 => (view === 'body' && p === 'bridge' ? -1 : SIDE[p]);

/** Reading order for the numbers: down the left side, then down the right. */
export function orderLabels(labels: Part[], view: AnatomyView = 'full'): Part[] {
  const by = (sd: -1 | 1) => labels.filter((p) => sideIn(view, p) === sd).sort((a, b) => anchorIn(view, a)[1] - anchorIn(view, b)[1]);
  return [...by(-1), ...by(1)];
}

export function Anatomy({ labels: given = [], highlight, view = 'full', id = 'anat' }: { labels?: Part[]; highlight?: Part; view?: AnatomyView; id?: string }) {
  const [vx, vy, vw, vh] = VIEWS[view];
  const labels = orderLabels(given, view);
  const anchor = (p: Part) => anchorIn(view, p);
  const side = (p: Part) => sideIn(view, p);
  // Spread labels down each side in anchor order, then pull them back up if they overflow the view.
  const placed = new Map<Part, [number, number]>();
  const gap = view === 'full' ? 46 : 32;
  const top = vy + 22, bottom = vy + vh - 22;
  for (const sd of [-1, 1] as const) {
    const list = labels.filter((p) => side(p) === sd).sort((a, b) => anchor(a)[1] - anchor(b)[1]);
    const ys = list.map((p) => Math.min(Math.max(anchor(p)[1], top), bottom));
    for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap);
    if (ys.length && ys[ys.length - 1] > bottom) {
      ys[ys.length - 1] = bottom;
      for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gap);
    }
    list.forEach((p, i) => placed.set(p, [sd * (vw / 2 - 22) + (vx + vw / 2), ys[i]]));
  }
  const r = view === 'full' ? 15 : 12;
  const sw = view === 'full' ? 1.6 : 1.3;
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} class="anatomy" role="img"
      aria-label={highlight ? 'Electric guitar with one part highlighted' : `Electric guitar with ${labels.length} numbered parts: ${labels.map((p) => PART_INFO[p].name).join(', ')}`}>
      <GuitarDefs id={id} m={m} />
      <GuitarArt id={id} m={m} />
      {highlight && <Hot part={highlight} />}
      {labels.map((p, i) => {
        const [ax, ay] = anchor(p);
        const [lx, ly] = placed.get(p)!;
        const elbow = lx - side(p) * 20;
        return (
          <g key={p} class="callout">
            <path d={`M${lx} ${ly} L${elbow} ${ly} L${ax} ${ay}`} fill="none" stroke="#fff" stroke-width={sw + 2.4} opacity=".85" />
            <path d={`M${lx} ${ly} L${elbow} ${ly} L${ax} ${ay}`} fill="none" stroke="#10162f" stroke-width={sw} />
            <circle cx={ax} cy={ay} r={view === 'full' ? 4 : 3.2} fill="#10162f" stroke="#fff" stroke-width="1.4" />
            <circle cx={lx} cy={ly} r={r} fill="#10162f" />
            <text x={lx} y={ly + r * 0.37} text-anchor="middle" font-size={r * 1.05} font-weight="700" fill="#fff" font-family="var(--ui)">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Numbered legend that matches the callouts. */
export function AnatomyLegend({ labels: given, view = 'full' }: { labels: Part[]; view?: AnatomyView }) {
  const labels = orderLabels(given, view);
  return (
    <ol class="legend">
      {labels.map((p, i) => (
        <li key={p}><span class="num" aria-hidden="true">{i + 1}</span><span><strong>{PART_INFO[p].name}.</strong> {PART_INFO[p].what}</span></li>
      ))}
    </ol>
  );
}
