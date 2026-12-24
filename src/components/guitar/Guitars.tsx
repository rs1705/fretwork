// Realistic front-view guitars, headstock up. 1 unit ≈ 1 mm.
// Every model shares the same parts (neck, frets, headstock, strings, hardware) and differs in body,
// electronics and hardware, so the drawings stay consistent wherever they appear.
import { fretDist, smooth, smoothClosed, type Pt } from './geometry';
import { REF_BODY, REF_GUARD, REF_HEAD, REF_KEYS, REF_POSTS } from './strat-ref';

export type ModelId = 's' | 'single' | 'super' | 'semi' | 'acoustic';

interface Pickup { kind: 'single' | 'hum'; y: number; angle?: number }
export interface Model {
  id: ModelId;
  nutY: number;
  scale: number;
  frets: number;
  nutHalf: number;
  endHalf: number;
  /** Where the visible maple neck stops past the fretboard. */
  heel: number;
  headstock: 'inline' | 'pointy' | 'three';
  body: Pt[];
  /** Straight segment that closes the body outline under the neck. */
  bodyClose: string;
  finish: 'burst' | 'cherry' | 'blue' | 'red' | 'natural';
  binding?: boolean;
  carved?: boolean;
  guard?: { d: string; color: 'cream' | 'tort' | 'black' };
  pickups: Pickup[];
  bridge: 'trem' | 'tom' | 'floyd' | 'acoustic';
  knobs: Pt[];
  knobStyle: 'cream' | 'gold' | 'black';
  switch?: { kind: 'blade' | 'toggle'; x: number; y: number; angle?: number };
  jack?: { x: number; y: number; angle: number; kind: 'plate' | 'side' };
  fholes?: boolean;
  soundhole?: { y: number; r: number };
  strap: [Pt, Pt];
  /** Finish gradient centre and radius. */
  glow: [number, number, number];
  viewBox: [number, number, number, number];
  inlays: number[];
  /** Exact outlines (used instead of the smoothed points when present). */
  bodyD?: string;
  headD?: string;
  keysD?: string[];
  postsAt?: Pt[];
}

// ---------- Models ----------
// S-style outline sampled from the reference drawing (see strat-ref.ts for the exact paths, which the
// S model draws). The sampled points are kept to derive the superstrat outline.
const S_BODY: Pt[] = [
  [-27.6, 598.1], [-36.5, 607.9], [-53.2, 609.8], [-68.2, 605.5], [-86.1, 588.9], [-91.4, 577.4], [-94.7, 552.7], [-101.4, 533.7],
  [-120, 536.6], [-132.3, 552.2], [-138.1, 569.9], [-140.4, 589.8], [-140.1, 594.8], [-138.3, 609.8], [-134.1, 632.2], [-126.6, 658.9],
  [-116.3, 690], [-111.8, 711.9], [-111.1, 722.1], [-111.3, 725], [-113.1, 736.4], [-118.9, 756.5], [-131.3, 784.2], [-144.3, 810.6],
  [-152.2, 835.3], [-156.6, 856.6], [-158.5, 871.8], [-158.9, 878.2], [-158.9, 884.8], [-157, 902.7], [-149.5, 925.1], [-132.8, 945.5],
  [-109.4, 961.7], [-91.5, 971.1], [-79.6, 975.6], [-67, 978.6], [-46.9, 982.1], [-20.4, 984.7], [3.2, 985.3],
  [30.3, 986], [53.6, 985.3], [78.7, 982.9], [103.5, 977.4], [128.1, 964.9], [143.6, 951.5], [150.5, 943.1],
  [158.5, 930], [164.6, 909.4], [165.8, 877.7], [161.5, 850.9], [153.9, 826.5], [145.1, 805.3], [137, 789.3],
  [130, 777.3], [123.6, 764.6], [117.5, 741.2], [117.6, 720.9], [124.1, 701.5], [130.3, 686.6], [136.9, 666.4],
  [141, 645.2], [139.3, 624.5], [132.6, 605.6], [120.4, 596.1], [105.9, 601.2], [100.7, 620.2], [97.7, 631.7], [81.2, 650.8],
  [58.7, 656.6], [39.6, 651.8], [30.3, 642.3], [30.3, 623.5], [30.2, 604.6], [24.1, 590.1], [5.3, 589.9], [-13.6, 589.7],
];

// Single-cut: bass shoulder meets the neck ≈ 16.5th fret; cutaway horn tip ≈ 19.5th fret, only ~40 mm above the cutaway floor.
const SINGLE_BODY: Pt[] = [
  [-27, 589], [-40, 582], [-62, 586], [-84, 596], [-99.5, 609], [-108, 622], [-113.6, 635], [-115.8, 648],
  [-114.7, 661], [-110.4, 674], [-105, 687], [-98.5, 700], [-93, 713], [-90.5, 726], [-91, 739], [-97.4, 752],
  [-107, 765], [-119, 778], [-130, 791], [-138.5, 804], [-146, 817], [-152.6, 830], [-157, 843], [-160.3, 856],
  [-162.6, 869], [-164, 882], [-164.5, 895], [-163, 908], [-160.5, 921], [-157, 934], [-151.5, 947], [-144.5, 960],
  [-135.5, 973], [-121, 986], [-100, 1000], [-70, 1012], [-35, 1019], [0, 1021], [35, 1019], [70, 1012], [97, 999],
  [122, 986], [136.3, 973], [146, 960], [152.6, 947], [158.5, 934], [162, 921], [164.3, 908], [165.5, 895],
  [165.5, 882], [164.5, 869], [162, 856], [157.5, 843], [153.5, 830], [147.5, 817], [140.5, 804], [131.5, 791],
  [121, 778], [109.3, 765], [98.5, 752], [91.5, 739], [89.5, 726], [91, 713], [95.5, 700], [101.5, 687],
  [107.5, 674], [111.8, 661], [112.8, 648], [108.5, 637], [99, 629], [90, 631], [77, 641], [61, 652],
  [45, 658], [30, 653],
];

const SUPER_BODY: Pt[] = [
  [-29, 662], [-40, 668], [-55, 664], [-68, 648], [-78, 624], [-86, 596], [-92, 568], [-97, 546],
  [-102, 530], [-110, 524], [-119, 529], [-127, 546], [-134, 572], [-138, 600], [-138, 620], [-135, 640],
  [-127, 662], [-116.3, 690], [-111.8, 711.9], [-111.1, 722.1], [-111.3, 725], [-113.1, 736.4], [-118.9, 756.5], [-131.3, 784.2],
  [-144.3, 810.6], [-152.2, 835.3], [-156.6, 856.6], [-158.5, 871.8], [-158.9, 878.2], [-158.9, 884.8], [-157, 902.7], [-149.5, 925.1],
  [-132.8, 945.5], [-109.4, 961.7], [-91.5, 971.1], [-79.6, 975.6], [-67, 978.6], [-46.9, 982.1], [-20.4, 984.7], [3.2, 985.3],
  [30.3, 986], [53.6, 985.3], [78.7, 982.9], [103.5, 977.4], [128.1, 964.9], [143.6, 951.5], [150.5, 943.1], [158.5, 930],
  [164.6, 909.4], [165.8, 877.7], [161.5, 850.9], [153.9, 826.5], [145.1, 805.3], [137, 789.3], [130, 777.3], [123.6, 764.6],
  [117.5, 741.2], [117.6, 720.9], [124.1, 701.5], [130.3, 686.6], [136.9, 666.4], [141, 642], [140, 622], [135, 605],
  [127, 592], [118, 584], [110, 582], [103, 587], [98, 602], [94, 624], [88, 646], [76, 666],
  [60, 680], [44, 685], [31, 681], [30, 670], [14, 664], [-8, 663],
];

const SEMI_BODY: Pt[] = [
  [-29, 632], [-38, 640], [-51, 638], [-62, 625], [-70, 604], [-76, 582], [-84, 563], [-96, 553],
  [-109, 556], [-119, 568], [-126, 588], [-133, 610], [-145, 632], [-163, 654], [-182, 680], [-196, 712],
  [-202, 748], [-197, 782], [-186, 808], [-183, 834], [-191, 862], [-201, 894], [-205, 928], [-202, 962],
  [-190, 996], [-166, 1024], [-128, 1044], [-70, 1055], [0, 1058], [70, 1055], [128, 1044], [166, 1024],
  [190, 996], [202, 962], [205, 928], [201, 894], [191, 862], [183, 834], [186, 808], [197, 782],
  [202, 748], [196, 712], [182, 680], [163, 654], [145, 632], [133, 610], [126, 588], [119, 568],
  [109, 556], [96, 553], [84, 563], [76, 582], [70, 604], [62, 625], [51, 638], [38, 640],
  [29, 632],
];

const ACOUSTIC_BODY: Pt[] = [
  [-28, 534], [-62, 534], [-98, 537], [-126, 546], [-143, 562], [-149, 586], [-147, 616], [-141, 650],
  [-137, 686], [-140, 722], [-152, 760], [-171, 802], [-189, 848], [-198, 896], [-197, 944], [-184, 988],
  [-154, 1020], [-104, 1038], [-48, 1044], [0, 1045], [48, 1044], [104, 1038], [154, 1020], [184, 988],
  [197, 944], [198, 896], [189, 848], [171, 802], [152, 760], [140, 722], [137, 686], [141, 650],
  [147, 616], [149, 586], [143, 562], [126, 546], [98, 537], [62, 534], [28, 534],
];

export const MODELS: Record<ModelId, Model> = {
  s: {
    id: 's', nutY: 200, scale: 648, frets: 21, nutHalf: 21, endHalf: 28, heel: 668, headstock: 'inline',
    body: S_BODY, bodyClose: ' L-27.6 598.1Z', finish: 'burst', guard: { d: `${REF_GUARD} Z`, color: 'cream' },
    bodyD: `${REF_BODY} Z`, headD: `${REF_HEAD} Z`, keysD: REF_KEYS, postsAt: REF_POSTS,
    pickups: [{ kind: 'single', y: 689.3 }, { kind: 'single', y: 749.1 }, { kind: 'single', y: 805.3, angle: 9.7 }],
    bridge: 'trem', knobs: [[56, 815.4], [95.3, 836], [129.7, 865]], knobStyle: 'cream',
    switch: { kind: 'blade', x: 98.4, y: 792.2, angle: 45 }, jack: { x: 95.7, y: 904.5, angle: 36, kind: 'plate' },
    strap: [[-98.8, 529], [2.5, 990]], glow: [0, 800, 230], viewBox: [-200, -6, 400, 1004],
    inlays: [3, 5, 7, 9, 15, 17, 19, 21],
  },
  single: {
    id: 'single', nutY: 200, scale: 628, frets: 22, nutHalf: 21.5, endHalf: 28.5, heel: 662, headstock: 'three',
    body: SINGLE_BODY, bodyClose: ' L-27 589Z', finish: 'cherry', binding: true, carved: true,
    pickups: [{ kind: 'hum', y: 684 }, { kind: 'hum', y: 786 }],
    bridge: 'tom', knobs: [[81, 874], [124, 848], [86, 928], [126, 902]], knobStyle: 'gold',
    switch: { kind: 'toggle', x: -78, y: 642 }, jack: { x: 166, y: 912, angle: 0, kind: 'side' },
    strap: [[0, 1020], [-60, 586]], glow: [0, 820, 250], viewBox: [-200, -6, 400, 1034],
    inlays: [3, 5, 7, 9, 15, 17, 19, 21],
  },
  super: {
    id: 'super', nutY: 200, scale: 648, frets: 24, nutHalf: 21.5, endHalf: 29, heel: 700, headstock: 'pointy',
    body: SUPER_BODY, bodyClose: ' L-29 662Z', finish: 'blue',
    pickups: [{ kind: 'hum', y: 726 }, { kind: 'single', y: 772 }, { kind: 'hum', y: 812 }],
    bridge: 'floyd', knobs: [[70, 840], [108, 868]], knobStyle: 'black',
    switch: { kind: 'blade', x: 100, y: 800, angle: 45 }, jack: { x: 96, y: 905, angle: 36, kind: 'plate' },
    strap: [[-110, 525], [2.5, 990]], glow: [0, 800, 250], viewBox: [-200, -6, 400, 1016],
    inlays: [3, 5, 7, 9, 15, 17, 19, 21],
  },
  semi: {
    id: 'semi', nutY: 200, scale: 628, frets: 22, nutHalf: 21.5, endHalf: 28.5, heel: 662, headstock: 'three',
    body: SEMI_BODY, bodyClose: ' L-29 632Z', finish: 'red', binding: true, fholes: true,
    guard: { d: smoothClosed([[48, 664], [58, 656], [71, 661], [84, 677], [96, 702], [106, 734], [112, 766], [110, 796], [100, 816], [85, 824], [69, 819], [57, 805], [51, 780], [48, 730]], 1), color: 'black' },
    pickups: [{ kind: 'hum', y: 688 }, { kind: 'hum', y: 788 }],
    bridge: 'tom', knobs: [[96, 912], [136, 896], [108, 962], [148, 946]], knobStyle: 'gold',
    switch: { kind: 'toggle', x: 108, y: 600 }, jack: { x: 176, y: 1000, angle: -50, kind: 'plate' },
    strap: [[0, 1057], [-97, 553]], glow: [0, 820, 310], viewBox: [-220, -6, 440, 1072],
    inlays: [3, 5, 7, 9, 15, 17, 19, 21],
  },
  acoustic: {
    id: 'acoustic', nutY: 175, scale: 645, frets: 20, nutHalf: 22, endHalf: 28, heel: 600, headstock: 'three',
    body: ACOUSTIC_BODY, bodyClose: ' L-28 534Z', finish: 'natural', binding: true,
    guard: { d: smooth([[34, 702], [52, 680], [74, 668], [98, 672], [118, 692], [128, 724], [124, 762], [104, 786], [74, 790], [50, 774], [38, 746]]) + 'Z', color: 'tort' },
    soundhole: { y: 668, r: 50 },
    pickups: [], bridge: 'acoustic', knobs: [], knobStyle: 'black',
    strap: [[0, 1044], [0, 1044]], glow: [0, 860, 300], viewBox: [-215, -6, 430, 1060],
    inlays: [3, 5, 7, 9, 15, 17, 19],
  },
};

// ---------- Geometry helpers ----------
export const bodyPath = (m: Model) => m.bodyD ?? smooth(m.body) + m.bodyClose;
export const fretY = (m: Model, n: number) => m.nutY + fretDist(n, m.scale);
export const saddleY = (m: Model) => m.nutY + m.scale;
export const boardEnd = (m: Model) => fretY(m, m.frets) + 11;
export const neckHalf = (m: Model, y: number) =>
  m.nutHalf + ((y - m.nutY) / (fretY(m, m.frets) - m.nutY)) * (m.endHalf - m.nutHalf);
const spacing = (m: Model) => (m.id === 'acoustic' ? 11 : 10.5);
/** x of string s (0 = low E … 5 = high e) at height y. */
export function stringX(m: Model, s: number, y: number) {
  const nutGap = (m.nutHalf * 2 - 7) / 5;
  const atNut = -2.5 * nutGap + s * nutGap;
  const atSaddle = -2.5 * spacing(m) + s * spacing(m);
  const t = (y - m.nutY) / (saddleY(m) - m.nutY);
  return atNut + (atSaddle - atNut) * t;
}

/** Tuner post positions for string 0 (low E) … 5 (high e). */
export function posts(m: Model): Pt[] {
  if (m.postsAt) return m.postsAt;
  const n = m.nutY;
  if (m.headstock === 'three') return [[-28, n - 42], [-32, n - 88], [-35, n - 134], [35, n - 134], [32, n - 88], [28, n - 42]];
  // Six-in-line posts sit on a diagonal, nearest the nut for low E (measured from the reference).
  return [0, 1, 2, 3, 4, 5].map((s) => [-20.5 + 6.98 * s, n - 38.5 - 23.42 * s] as const);
}

export function headstockPath(m: Model): string {
  if (m.headD) return m.headD;
  const n = m.nutY;
  const h = m.nutHalf;
  const at = (pts: Pt[]) => pts.map(([x, y]) => [x, n + y] as const);
  if (m.headstock === 'three') {
    return smooth(at([[h, 0], [24, -16], [30, -46], [37, -86], [43, -126], [47, -160], [44, -176], [32, -182], [16, -178], [0, -174], [-16, -178], [-32, -182], [-44, -176], [-47, -160], [-43, -126], [-37, -86], [-30, -46], [-24, -16], [-h, 0]]), 0.85) + 'Z';
  }
  if (m.headstock === 'pointy') {
    return smooth(at([[h, 0], [23, -24], [24, -60], [20, -100], [10, -140], [-6, -172], [-24, -192], [-40, -196], [-52, -188], [-58, -164], [-60, -124], [-59, -80], [-55, -44], [-44, -20], [-30, -8], [-h, 0]]), 0.9) + 'Z';
  }
  // Six-in-line: the bass edge follows the diagonal tuner line; the treble edge flares to a rounded tip.
  return smooth(at([[h, 0], [24, -18], [30, -42], [37, -72], [43, -102], [48, -130], [52, -154], [53, -170], [48, -184], [36, -192], [22, -193], [10, -188], [3, -178], [-1, -160], [-7, -136], [-14, -111], [-21, -86], [-27, -62], [-32, -42], [-32, -24], [-27, -10], [-h, 0]]), 1) + 'Z';
}

// ---------- Drawing ----------
const FINISH: Record<Model['finish'], [string, number][]> = {
  // Three-tone burst: amber centre, a red band, near-black edge.
  burst: [['#f7c552', 0], ['#efa437', 0.36], ['#d2651f', 0.52], ['#a3231a', 0.66], ['#3d0d08', 0.82], ['#120504', 1]],
  // Honey burst for the single-cut.
  cherry: [['#fad16a', 0], ['#f2ab45', 0.4], ['#d9742b', 0.62], ['#a5401a', 0.8], ['#5c1a0b', 0.94], ['#2e0c05', 1]],
  blue: [['#5a88ff', 0], ['#2f5cf0', 0.4], ['#1d3fbf', 0.66], ['#0f2273', 0.86], ['#070f3a', 1]],
  red: [['#ee4656', 0], ['#cf2034', 0.42], ['#a01224', 0.66], ['#600816', 0.86], ['#2e030a', 1]],
  natural: [['#f3d9a4', 0], ['#edcb8d', 0.45], ['#e3b872', 0.7], ['#cf9a55', 0.88], ['#93602e', 1]],
};

export function GuitarDefs({ id, m }: { id: string; m: Model }) {
  const [cx, cy, r] = m.glow;
  return (
    <defs>
      <radialGradient id={`${id}-finish`} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
        {FINISH[m.finish].map(([c, o], i) => <stop key={i} offset={o} stop-color={c} />)}
      </radialGradient>
      <clipPath id={`${id}-bodyclip`}><path d={bodyPath(m)} /></clipPath>
      <radialGradient id={`${id}-carve`} cx="-30" cy="830" r="190" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fff" stop-opacity=".2" /><stop offset="1" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-sheen`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0" /><stop offset=".42" stop-color="#fff" stop-opacity="0" />
        <stop offset=".5" stop-color="#fff" stop-opacity=".16" /><stop offset=".58" stop-color="#fff" stop-opacity="0" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-maple`} x1="0" x2="1">
        <stop offset="0" stop-color="#c38f4f" /><stop offset=".22" stop-color="#e5c088" />
        <stop offset=".6" stop-color="#ecce98" /><stop offset="1" stop-color="#c2904f" />
      </linearGradient>
      <linearGradient id={`${id}-dark`} x1="0" x2="1">
        <stop offset="0" stop-color="#0e0c0c" /><stop offset=".5" stop-color="#2b2725" /><stop offset="1" stop-color="#0e0c0c" />
      </linearGradient>
      <linearGradient id={`${id}-rose`} x1="0" x2="1">
        <stop offset="0" stop-color="#26150d" /><stop offset=".5" stop-color="#3f2518" /><stop offset="1" stop-color="#26150d" />
      </linearGradient>
      <linearGradient id={`${id}-chrome`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#fdfdfe" /><stop offset=".42" stop-color="#d2d6db" />
        <stop offset=".52" stop-color="#9aa1a9" /><stop offset="1" stop-color="#e9ecef" />
      </linearGradient>
      <linearGradient id={`${id}-chromeh`} x1="0" x2="1">
        <stop offset="0" stop-color="#a9b0b7" /><stop offset=".45" stop-color="#f6f7f8" /><stop offset="1" stop-color="#9aa1a9" />
      </linearGradient>
      <linearGradient id={`${id}-cream`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#fbf9f3" /><stop offset="1" stop-color="#ebe6da" />
      </linearGradient>
      <linearGradient id={`${id}-tort`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="#5a2a12" /><stop offset=".35" stop-color="#2c140a" />
        <stop offset=".6" stop-color="#7a3a16" /><stop offset="1" stop-color="#24100a" />
      </linearGradient>
      <radialGradient id={`${id}-knob`} cx=".4" cy=".35" r=".75">
        <stop offset="0" stop-color="#fffefa" /><stop offset=".65" stop-color="#efeadf" /><stop offset="1" stop-color="#cfc7b5" />
      </radialGradient>
      <radialGradient id={`${id}-gold`} cx=".4" cy=".35" r=".75">
        <stop offset="0" stop-color="#ffe7a6" /><stop offset=".55" stop-color="#d9a034" /><stop offset="1" stop-color="#835414" />
      </radialGradient>
      <radialGradient id={`${id}-blackknob`} cx=".4" cy=".35" r=".75">
        <stop offset="0" stop-color="#60646b" /><stop offset=".6" stop-color="#26282c" /><stop offset="1" stop-color="#0d0e10" />
      </radialGradient>
      <radialGradient id={`${id}-pole`} cx=".35" cy=".35" r=".7">
        <stop offset="0" stop-color="#f4f5f6" /><stop offset=".6" stop-color="#a5abb2" /><stop offset="1" stop-color="#6b7279" />
      </radialGradient>
    </defs>
  );
}

const Screw = ({ x, y, r = 2.1 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#c9ced3" stroke="#7d848b" stroke-width="0.5" />
    <path d={`M${x - r * 0.6} ${y} h${r * 1.2}`} stroke="#6b7279" stroke-width="0.6" />
  </g>
);

export function SinglePickup({ id, y, angle = 0, cover = 'cream' }: { id: string; y: number; angle?: number; cover?: 'cream' | 'black' }) {
  const cream = cover === 'cream';
  return (
    <g transform={`translate(0 ${y}) rotate(${angle})`}>
      <rect x="-35" y="-8.6" width="70" height="17.2" rx="8.6" fill="#000" opacity=".32" transform="translate(0.6 1.4)" />
      <rect x="-35" y="-8.6" width="70" height="17.2" rx="8.6" fill={cream ? `url(#${id}-cream)` : '#18191c'} stroke={cream ? '#c9c0ad' : '#000'} stroke-width="0.8" />
      {[0, 1, 2, 3, 4, 5].map((s) => <circle key={s} cx={-26.25 + s * 10.5} cy="0" r="2.5" fill={`url(#${id}-pole)`} />)}
      <Screw x={-40} y={0} />
      <Screw x={40} y={0} />
    </g>
  );
}

export function Humbucker({ id, y, ring = true }: { id: string; y: number; ring?: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {ring && (
        <g>
          <rect x="-46" y="-25" width="92" height="50" rx="7" fill="#000" opacity=".3" transform="translate(0 1.5)" />
          <rect x="-46" y="-25" width="92" height="50" rx="7" fill={`url(#${id}-cream)`} stroke="#b9b09b" stroke-width="0.8" />
          <Screw x={-41} y={-20} r={1.6} /><Screw x={41} y={-20} r={1.6} /><Screw x={-41} y={20} r={1.6} /><Screw x={41} y={20} r={1.6} />
        </g>
      )}
      <rect x="-36" y="-18" width="72" height="36" rx="3" fill="#000" opacity=".3" transform="translate(0 1.4)" />
      <rect x="-36" y="-18" width="72" height="36" rx="3" fill={`url(#${id}-chromeh)`} stroke="#7e858d" stroke-width="0.8" />
      {[-9, 9].map((cy) => [0, 1, 2, 3, 4, 5].map((s) => <circle key={`${cy}${s}`} cx={-26.25 + s * 10.5} cy={cy} r="2.4" fill={`url(#${id}-pole)`} stroke="#6b7279" stroke-width="0.4" />))}
    </g>
  );
}

function Knob({ id, x, y, style }: { id: string; x: number; y: number; style: Model['knobStyle'] }) {
  const fill = style === 'cream' ? 'knob' : style === 'gold' ? 'gold' : 'blackknob';
  return (
    <g>
      <circle cx={x + 0.8} cy={y + 2} r="13" fill="#000" opacity=".3" />
      <circle cx={x} cy={y} r="13" fill={`url(#${id}-${fill})`} stroke={style === 'cream' ? '#bcb29c' : '#2f220b'} stroke-width="0.8" />
      <circle cx={x} cy={y} r="9" fill={`url(#${id}-${fill})`} stroke={style === 'cream' ? '#d8d0bd' : style === 'gold' ? '#9b6a1d' : '#45484e'} stroke-width="1.6" stroke-dasharray="1.1 1.1" />
      <line x1={x} x2={x} y1={y - 12.4} y2={y - 9.6} stroke={style === 'black' ? '#d6d9dd' : '#6a6152'} stroke-width="1.2" />
    </g>
  );
}

function Fhole({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 860) scale(${flip ? -1.3 : 1.3} 1.3)`} fill="#0d0605">
      <circle cx="-6" cy="-62" r="4.6" />
      <circle cx="6" cy="62" r="4.6" />
      <path d="M-7 -60 C 6 -40, -11 -16, -1 0 C 9 16, -7 40, 5 60 L 10 57 C -1 40, 15 16, 4 0 C -6 -16, 10 -40, -2 -62 Z" />
      <path d="M-8 -2 h16 v4 h-16z" />
    </g>
  );
}

export function GuitarArt({ id, m }: { id: string; m: Model }) {
  const g = (n: string) => `url(#${id}-${n})`;
  const nut = m.nutY;
  const be = boardEnd(m);
  const sy = saddleY(m);
  const bodyD = bodyPath(m);
  const nh = (y: number) => neckHalf(m, y);
  const board = `M${-nh(nut)} ${nut} L${-nh(be)} ${be - 2} Q0 ${be + 6} ${nh(be)} ${be - 2} L${nh(nut)} ${nut}Z`;
  const neck = `M${-nh(nut) - 0.9} ${nut} L${-nh(m.heel) - 0.9} ${m.heel} Q0 ${m.heel + 9} ${nh(m.heel) + 0.9} ${m.heel} L${nh(nut) + 0.9} ${nut}Z`;
  const mid = (n: number) => (fretY(m, n - 1) + fretY(m, n)) / 2;
  const P = posts(m);
  const three = m.headstock === 'three';
  const acoustic = m.id === 'acoustic';
  const saddleOff = acoustic ? [3, 2.4, 1.8, 1.2, 0.6, 0] : [5, 3.5, 2.5, 2, 1, 0];
  const guardFill = m.guard?.color === 'cream' ? g('cream') : m.guard?.color === 'tort' ? g('tort') : '#121212';
  return (
    <g>
      {/* Body with edge roundover, arm contour and a gloss sheen */}
      <path d={bodyD} fill="#000" opacity=".18" transform="translate(3 5)" />
      <path d={bodyD} fill={g('finish')} />
      <g clip-path={`url(#${id}-bodyclip)`}>
        {m.carved && <path d={bodyD} fill={g('carve')} />}
        <path d={bodyD} fill="none" stroke="#000" stroke-width="22" opacity=".22" />
        <path d={bodyD} fill="none" stroke="#fff" stroke-width="3" opacity=".28" transform="translate(-1.6 -1.6)" />
        {!m.binding && !acoustic && <ellipse cx="-150" cy="900" rx="40" ry="110" fill="#fff" opacity=".07" />}
        <path d={bodyD} fill={g('sheen')} />
      </g>
      {m.binding && <path d={bodyD} fill="none" stroke="#efe6cf" stroke-width="3.4" />}
      <path d={bodyD} fill="none" stroke="#0d0402" stroke-width="1.1" />
      {m.fholes && <><Fhole x={-142} /><Fhole x={142} flip /></>}
      {m.soundhole && (
        <g>
          <circle cy={m.soundhole.y} r={m.soundhole.r + 14} fill="none" stroke="#2b1a10" stroke-width="2" />
          <circle cy={m.soundhole.y} r={m.soundhole.r + 10} fill="none" stroke="#7a4a22" stroke-width="5" />
          <circle cy={m.soundhole.y} r={m.soundhole.r + 6} fill="none" stroke="#2b1a10" stroke-width="1.5" />
          <circle cy={m.soundhole.y} r={m.soundhole.r} fill="#120a06" />
        </g>
      )}
      {/* Pickguard: shadow, then a three-ply bevel (light / dark / light) */}
      {m.guard && (
        <g>
          <path d={m.guard.d} fill="#000" opacity=".35" transform="translate(1 2)" />
          {m.guard.color === 'cream' && <path d={m.guard.d} fill="none" stroke="#f4f1e8" stroke-width="5" />}
          {m.guard.color === 'cream' && <path d={m.guard.d} fill="none" stroke="#1d1b19" stroke-width="2.6" />}
          {m.guard.color !== 'cream' && <path d={m.guard.d} fill="none" stroke="#e9e2d0" stroke-width="3.4" />}
          <path d={m.guard.d} fill={guardFill} stroke={m.guard.color === 'cream' ? 'none' : '#000'} stroke-width="1" />
        </g>
      )}
      {m.id === 's' && [[-44, 718], [-46, 640], [-66, 788], [-52, 838], [44, 842], [136, 878], [112, 807], [125, 826], [112, 681], [35, 664], [116, 621]].map(([x, y], i) => (
        <Screw key={i} x={x} y={y} />
      ))}
      {/* Neck (maple) and rosewood fretboard */}
      <path d={neck} fill={g('maple')} />
      <path d={board} fill={g('rose')} />
      {[-0.6, -0.25, 0.1, 0.42].map((k, i) => (
        <path key={i} d={`M${k * 38} ${nut + 4} L${k * 50} ${be - 6}`} stroke="#57361f" stroke-width="0.8" opacity=".5" />
      ))}
      {m.inlays.filter((n) => n <= m.frets).map((n) => <circle key={n} cx="0" cy={mid(n)} r="3.3" fill="#ece3d0" />)}
      <circle cx="-10" cy={mid(12)} r="3.3" fill="#ece3d0" />
      <circle cx="10" cy={mid(12)} r="3.3" fill="#ece3d0" />
      {Array.from({ length: m.frets }, (_, i) => i + 1).map((n) => {
        const y = fretY(m, n);
        return (
          <g key={n}>
            <line x1={-nh(y)} x2={nh(y)} y1={y + 0.6} y2={y + 0.6} stroke="#140b06" stroke-width="1.2" opacity=".6" />
            <line x1={-nh(y)} x2={nh(y)} y1={y} y2={y} stroke="#d5d9dd" stroke-width="1.7" />
          </g>
        );
      })}
      {/* Pickups */}
      {m.pickups.map((p, i) => p.kind === 'single'
        ? <SinglePickup key={i} id={id} y={p.y} angle={p.angle} cover={m.id === 'super' ? 'black' : 'cream'} />
        : <Humbucker key={i} id={id} y={p.y} ring={m.id !== 'super'} />)}
      {/* Bridge */}
      {m.bridge === 'trem' && (
        <g>
          <rect x="-36" y={sy - 13} width="76" height="40" rx="4" fill="#000" opacity=".3" transform="translate(0.8 1.8)" />
          <rect x="-36" y={sy - 13} width="76" height="40" rx="4" fill={g('chrome')} stroke="#858c93" stroke-width="0.8" />
          {[0, 1, 2, 3, 4, 5].map((s) => <Screw key={`b${s}`} x={-30 + s * 12} y={sy - 8} r={1.7} />)}
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <g key={s}>
              <rect x={-26.25 + s * 10.5 - 4.4} y={sy - 4 + saddleOff[s]} width="8.8" height="17" rx="1.2" fill={g('chromeh')} stroke="#6f767d" stroke-width="0.6" />
              <circle cx={-26.25 + s * 10.5 - 2} cy={sy + 3 + saddleOff[s]} r="1.1" fill="#5e656c" />
              <circle cx={-26.25 + s * 10.5 + 2} cy={sy + 3 + saddleOff[s]} r="1.1" fill="#5e656c" />
              <line x1={-26.25 + s * 10.5} x2={-26.25 + s * 10.5} y1={sy + 13 + saddleOff[s]} y2={sy + 25} stroke="#8d949b" stroke-width="1.2" />
            </g>
          ))}
          <path d={`M36 ${sy + 20} C46 ${sy + 4} 70 ${sy - 50} 82 ${sy - 80}`} fill="none" stroke="#000" stroke-width="3.6" opacity=".25" transform="translate(1.2 2)" />
          <path d={`M36 ${sy + 20} C46 ${sy + 4} 70 ${sy - 50} 82 ${sy - 80}`} fill="none" stroke={g('chromeh')} stroke-width="3.2" stroke-linecap="round" />
          <path d={`M81 ${sy - 78} L87 ${sy - 96}`} stroke="#f4f1e8" stroke-width="6.5" stroke-linecap="round" />
        </g>
      )}
      {m.bridge === 'floyd' && (
        <g>
          <rect x="-40" y={sy - 16} width="80" height="58" rx="6" fill="#000" opacity=".3" transform="translate(0 1.5)" />
          <rect x="-40" y={sy - 16} width="80" height="58" rx="6" fill="#1e2024" stroke="#000" stroke-width="0.9" />
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <g key={s}>
              <rect x={-26.25 + s * 10.5 - 4.4} y={sy - 6 + saddleOff[s]} width="8.8" height="22" rx="1.4" fill="#3a3d42" stroke="#0e0f11" stroke-width="0.6" />
              <circle cx={-26.25 + s * 10.5} cy={sy + 34} r="3.6" fill="#4a4e54" stroke="#0e0f11" stroke-width="0.6" />
            </g>
          ))}
          <path d={`M40 ${sy + 20} C58 ${sy + 26} 74 ${sy + 50} 86 ${sy + 98}`} fill="none" stroke="#2a2d31" stroke-width="3.4" stroke-linecap="round" />
        </g>
      )}
      {m.bridge === 'tom' && (
        <g>
          <rect x="-44" y={sy - 6} width="88" height="12" rx="4" fill="#000" opacity=".3" transform="translate(0 1.5)" />
          <rect x="-44" y={sy - 6} width="88" height="12" rx="4" fill={g('chrome')} stroke="#7e858d" stroke-width="0.8" />
          {[0, 1, 2, 3, 4, 5].map((s) => <rect key={s} x={-26.25 + s * 10.5 - 3.5} y={sy - 5 + saddleOff[s] * 0.5} width="7" height="9" rx="1" fill={g('chromeh')} stroke="#7e858d" stroke-width="0.6" />)}
          <rect x="-46" y={sy + 34} width="92" height="13" rx="6.5" fill="#000" opacity=".3" transform="translate(0 1.5)" />
          <rect x="-46" y={sy + 34} width="92" height="13" rx="6.5" fill={g('chrome')} stroke="#7e858d" stroke-width="0.8" />
          <circle cx="-38" cy={sy + 40.5} r="3.4" fill="#8f969e" /><circle cx="38" cy={sy + 40.5} r="3.4" fill="#8f969e" />
        </g>
      )}
      {m.bridge === 'acoustic' && (
        <g>
          <path d={`M-78 ${sy - 4} Q-82 ${sy + 14} -66 ${sy + 24} L66 ${sy + 24} Q82 ${sy + 14} 78 ${sy - 4} Q0 ${sy - 14} -78 ${sy - 4}Z`} fill="#000" opacity=".3" transform="translate(0 1.5)" />
          <path d={`M-78 ${sy - 4} Q-82 ${sy + 14} -66 ${sy + 24} L66 ${sy + 24} Q82 ${sy + 14} 78 ${sy - 4} Q0 ${sy - 14} -78 ${sy - 4}Z`} fill={g('rose')} stroke="#1a0e08" stroke-width="1" />
          <rect x="-36" y={sy - 2} width="72" height="4" rx="1.5" fill="#f3ecdb" transform={`rotate(2 0 ${sy})`} />
          {[0, 1, 2, 3, 4, 5].map((s) => <circle key={s} cx={-27.5 + s * 11} cy={sy + 13} r="3" fill="#f3ecdb" stroke="#8b7f66" stroke-width="0.6" />)}
        </g>
      )}
      {/* Controls */}
      {m.switch?.kind === 'blade' && (
        <g transform={`translate(${m.switch.x} ${m.switch.y}) rotate(${m.switch.angle ?? 0})`}>
          <rect x="-15" y="-2.2" width="30" height="4.4" rx="2.2" fill="#1d1b19" />
          <Screw x={-21} y={0} r={1.5} /><Screw x={21} y={0} r={1.5} />
          <rect x="-3.5" y="-5" width="7" height="10" rx="3" fill={m.id === 'super' ? '#1b1c1f' : g('cream')} stroke="#8b826f" stroke-width="0.7" transform="rotate(-90)" />
        </g>
      )}
      {m.switch?.kind === 'toggle' && (
        <g>
          <circle cx={m.switch.x} cy={m.switch.y} r="13" fill={g('cream')} stroke="#a89f8a" stroke-width="0.8" />
          <circle cx={m.switch.x} cy={m.switch.y} r="5" fill={g('chrome')} stroke="#7e858d" stroke-width="0.6" />
          <line x1={m.switch.x} y1={m.switch.y} x2={m.switch.x - 3} y2={m.switch.y - 14} stroke="#b7bdc4" stroke-width="2.6" stroke-linecap="round" />
          <circle cx={m.switch.x - 3} cy={m.switch.y - 15} r="3.6" fill="#f3ecdb" stroke="#9c947f" stroke-width="0.6" />
        </g>
      )}
      {m.knobs.map(([x, y], i) => <Knob key={i} id={id} x={x} y={y} style={m.knobStyle} />)}
      {m.jack?.kind === 'plate' && (
        <g transform={`translate(${m.jack.x} ${m.jack.y}) rotate(${m.jack.angle})`}>
          <path d="M-29 0 Q-15 -12 0 -12 Q15 -12 29 0 Q15 12 0 12 Q-15 12 -29 0Z" fill="#000" opacity=".3" transform="translate(0.8 1.6)" />
          <path d="M-29 0 Q-15 -12 0 -12 Q15 -12 29 0 Q15 12 0 12 Q-15 12 -29 0Z" fill={g('chromeh')} stroke="#7e858d" stroke-width="0.8" />
          <ellipse rx="9" ry="7" fill="#5f666d" opacity=".55" />
          <circle r="4.4" fill="#1f2226" stroke="#c9ced3" stroke-width="1" />
          <Screw x={-21} y={0} r={1.5} /><Screw x={21} y={0} r={1.5} />
        </g>
      )}
      {m.jack?.kind === 'side' && (
        <g><rect x={m.jack.x - 4} y={m.jack.y - 9} width="8" height="18" rx="2" fill={g('chrome')} stroke="#7e858d" stroke-width="0.8" /></g>
      )}
      {m.strap.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={g('chrome')} stroke="#7e858d" stroke-width="0.8" />)}
      {/* Headstock */}
      <path d={headstockPath(m)} fill="#000" opacity=".16" transform="translate(2 3)" />
      <path d={headstockPath(m)} fill={three ? g('dark') : g('maple')} stroke={three ? '#000' : '#a77c45'} stroke-width="0.9" />
      {!three && !m.headD && (
        <text x="30" y={nut - 118} transform={`rotate(-76 30 ${nut - 118})`} text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#6f4a26" opacity=".75">fretwork</text>
      )}
      {three && <text x="0" y={nut - 152} text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" fill="#e9dcc0" opacity=".9">fretwork</text>}
      {m.keysD && m.keysD.map((d, s) => (
        <g key={`k${s}`}>
          <path d={d} fill="#000" opacity=".22" transform="translate(0.8 1.4)" />
          <path d={d} fill={g('chromeh')} stroke="#7e858d" stroke-width="0.7" />
        </g>
      ))}
      {P.map(([x, y], s) => {
        if (m.keysD) {
          return (
            <g key={s}>
              <circle cx={x} cy={y} r="5.8" fill={g('chrome')} stroke="#7e858d" stroke-width="0.7" />
              <circle cx={x} cy={y} r="2.8" fill="#8c939a" stroke="#5f666d" stroke-width="0.6" />
            </g>
          );
        }
        if (!three) {
          const kx = x - 17, ky = y - 11;
          return (
            <g key={s}>
              <path d={`M${x} ${y} L${kx} ${ky}`} stroke={g('chromeh')} stroke-width="5" stroke-linecap="round" />
              <ellipse cx={kx - 4} cy={ky - 2.4} rx="9" ry="6.6" transform={`rotate(-17 ${kx - 4} ${ky - 2.4})`} fill="#000" opacity=".25" />
              <ellipse cx={kx - 5} cy={ky - 3.5} rx="9" ry="6.6" transform={`rotate(-17 ${kx - 5} ${ky - 3.5})`} fill={m.id === 'super' ? '#26282c' : g('chrome')} stroke="#7e858d" stroke-width="0.7" />
              <circle cx={x} cy={y} r="5.6" fill={g('chrome')} stroke="#7e858d" stroke-width="0.7" />
              <circle cx={x} cy={y} r="2.8" fill="#8c939a" stroke="#5f666d" stroke-width="0.6" />
            </g>
          );
        }
        const side = x < 0 ? -1 : 1;
        const kx = side * (Math.abs(x) + 13);
        return (
          <g key={s}>
            <rect x={side < 0 ? kx - 13 : kx - 1} y={y - 2.6} width="14" height="5.2" rx="1.2" fill={g('chromeh')} />
            <ellipse cx={kx + side * 17} cy={y} rx="7.5" ry="9" fill="#000" opacity=".25" transform="translate(0.8 1.5)" />
            <ellipse cx={kx + side * 17} cy={y} rx="7.5" ry="9" fill={acoustic || m.id === 'single' ? g('cream') : g('chrome')} stroke="#7e858d" stroke-width="0.7" />
            <circle cx={x} cy={y} r="6" fill={g('chrome')} stroke="#7e858d" stroke-width="0.7" />
            <circle cx={x} cy={y} r="3" fill="#8c939a" stroke="#5f666d" stroke-width="0.6" />
          </g>
        );
      })}
      {!three && (
        <g>
          <path d={`M9 ${nut - 70} h12 a3 3 0 0 1 0 6 h-12 a3 3 0 0 1 0 -6z`} fill={g('chromeh')} stroke="#7e858d" stroke-width="0.6" />
          <Screw x={15} y={nut - 67} r={1.2} />
        </g>
      )}
      <rect x={-nh(nut)} y={nut - 5} width={nh(nut) * 2} height="6" rx="1" fill={m.headstock === 'pointy' ? '#2a2d31' : '#f3ecdb'} stroke="#cbbf9f" stroke-width="0.6" />
      {/* Strings: tuner post → nut → saddle */}
      {[0, 1, 2, 3, 4, 5].map((s) => {
        const w = [1.7, 1.45, 1.2, 1.0, 0.8, 0.65][s];
        const end = sy + (acoustic ? 0 : 3) + saddleOff[s] * (m.bridge === 'trem' ? 1 : 0.5);
        const via = !three && s >= 4 ? ` L${s === 4 ? 12 : 17.5} ${nut - 67}` : '';
        const d = `M${P[s][0]} ${P[s][1]}${via} L${stringX(m, s, nut)} ${nut - 2} L${stringX(m, s, end)} ${end}${m.bridge === 'tom' ? ` L${(-26.25 + s * 10.5) * 1.02} ${sy + 38}` : ''}`;
        const wound = acoustic ? s < 4 : s < 3;
        return (
          <g key={s} fill="none" stroke-linejoin="round">
            <path d={d} stroke="#1b1a18" stroke-width={w + 0.8} opacity=".3" transform="translate(0.9 1.2)" />
            <path d={d} stroke={acoustic && wound ? '#d2b071' : wound ? '#c8c2b5' : '#eef0f2'} stroke-width={w} />
          </g>
        );
      })}
    </g>
  );
}

/** A complete guitar as an image. */
export function Guitar({ model, id, class: cls, title }: { model: ModelId; id?: string; class?: string; title?: string }) {
  const m = MODELS[model];
  const uid = id ?? `g-${model}`;
  return (
    <svg viewBox={m.viewBox.join(' ')} class={cls} role="img" aria-label={title ?? 'Guitar'} preserveAspectRatio="xMidYMid meet">
      <GuitarDefs id={uid} m={m} />
      <GuitarArt id={uid} m={m} />
    </svg>
  );
}
