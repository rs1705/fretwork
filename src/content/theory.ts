// Music theory primitives shared by content, audio and UI.

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export type NoteName = (typeof NOTE_NAMES)[number];

/** Strings indexed 0 = low E (6th string) … 5 = high e (1st string). MIDI numbers, standard tuning. */
export const STANDARD_TUNING = [40, 45, 50, 55, 59, 64];
export const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];
/** Human name for a string index, e.g. 0 → "low E (6th)". */
export function stringName(s: number): string {
  const num = 6 - s;
  const base = s === 0 ? 'low E' : s === 5 ? 'high e' : STRING_LABELS[s];
  return `${base} string (${num}${num === 1 ? 'st' : num === 2 ? 'nd' : num === 3 ? 'rd' : 'th'})`;
}

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const freqToMidi = (f: number) => 69 + 12 * Math.log2(f / 440);
export const pitchClass = (m: number) => ((Math.round(m) % 12) + 12) % 12;
export const noteName = (m: number) => NOTE_NAMES[pitchClass(m)];
export const noteWithOctave = (m: number) => `${noteName(m)}${Math.floor(Math.round(m) / 12) - 1}`;
export const fretMidi = (string: number, fret: number) => STANDARD_TUNING[string] + fret;
export const pcFromName = (n: string) => NOTE_NAMES.indexOf(n as NoteName);

export type Pos = { s: number; f: number };

export interface ChordShape {
  name: string;
  /** Fret per string low E → high e. -1 = muted, 0 = open. */
  frets: number[];
  /** Finger number per string (0 = none). */
  fingers: number[];
  /** Barre across strings at a fret. */
  barre?: { fret: number; from: number; to: number };
  /** Pitch classes that make up the chord (for mic detection). */
  tones: number[];
}

const pcs = (...n: string[]) => n.map(pcFromName);

export const CHORDS: Record<string, ChordShape> = {
  Em: { name: 'Em', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], tones: pcs('E', 'G', 'B') },
  E: { name: 'E', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], tones: pcs('E', 'G#', 'B') },
  Am: { name: 'Am', frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], tones: pcs('A', 'C', 'E') },
  A: { name: 'A', frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], tones: pcs('A', 'C#', 'E') },
  D: { name: 'D', frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], tones: pcs('D', 'F#', 'A') },
  Dm: { name: 'Dm', frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], tones: pcs('D', 'F', 'A') },
  G: { name: 'G', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], tones: pcs('G', 'B', 'D') },
  C: { name: 'C', frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], tones: pcs('C', 'E', 'G') },
  E5: { name: 'E5', frets: [0, 2, 2, -1, -1, -1], fingers: [0, 2, 3, 0, 0, 0], tones: pcs('E', 'B') },
  D5: { name: 'D5', frets: [-1, 5, 7, 7, -1, -1], fingers: [0, 1, 3, 4, 0, 0], tones: pcs('D', 'A') },
  F5: { name: 'F5', frets: [1, 3, 3, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], tones: pcs('F', 'C') },
  B5: { name: 'B5', frets: [7, 9, 9, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], tones: pcs('B', 'F#') },
  E5x: { name: 'E5', frets: [-1, 7, 9, 9, -1, -1], fingers: [0, 1, 3, 4, 0, 0], tones: pcs('E', 'B') },
  A5: { name: 'A5', frets: [5, 7, 7, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], tones: pcs('A', 'E') },
  G5: { name: 'G5', frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], tones: pcs('G', 'D') },
  C5: { name: 'C5', frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], tones: pcs('C', 'G') },
  F: {
    name: 'F', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 1, from: 0, to: 5 }, tones: pcs('F', 'A', 'C'),
  },
  Gbarre: {
    name: 'G (barre)', frets: [3, 5, 5, 4, 3, 3], fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 3, from: 0, to: 5 }, tones: pcs('G', 'B', 'D'),
  },
  Fsm: {
    name: 'F#m', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1],
    barre: { fret: 2, from: 0, to: 5 }, tones: pcs('F#', 'A', 'C#'),
  },
  Bm: {
    name: 'Bm', frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: 2, from: 1, to: 5 }, tones: pcs('B', 'D', 'F#'),
  },
  B: {
    name: 'B', frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1],
    barre: { fret: 2, from: 1, to: 5 }, tones: pcs('B', 'D#', 'F#'),
  },
  Cbarre: {
    name: 'C (barre)', frets: [-1, 3, 5, 5, 5, 3], fingers: [0, 1, 2, 3, 4, 1],
    barre: { fret: 3, from: 1, to: 5 }, tones: pcs('C', 'E', 'G'),
  },
  // Dominant 7ths — the sound of the blues.
  A7: { name: 'A7', frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0], tones: pcs('A', 'C#', 'E', 'G') },
  D7: { name: 'D7', frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], tones: pcs('D', 'F#', 'A', 'C') },
  E7: { name: 'E7', frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0], tones: pcs('E', 'G#', 'B', 'D') },
  B7: { name: 'B7', frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4], tones: pcs('B', 'D#', 'F#', 'A') },
  // Easy shimmer chords used all over film songs.
  Fmaj7: { name: 'Fmaj7', frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0], tones: pcs('F', 'A', 'C', 'E') },
  Cadd9: { name: 'Cadd9', frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0], tones: pcs('C', 'E', 'G', 'D') },
  Dsus2: { name: 'Dsus2', frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], tones: pcs('D', 'E', 'A') },
  Dsus4: { name: 'Dsus4', frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4], tones: pcs('D', 'G', 'A') },
  Asus2: { name: 'Asus2', frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0], tones: pcs('A', 'B', 'E') },
  Asus4: { name: 'Asus4', frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], tones: pcs('A', 'D', 'E') },
  Fmini: {
    name: 'F', frets: [-1, -1, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1],
    barre: { fret: 1, from: 4, to: 5 }, tones: pcs('F', 'A', 'C'),
  },
  Am7: { name: 'Am7', frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], tones: pcs('A', 'C', 'E', 'G') },
  Em7: { name: 'Em7', frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], tones: pcs('E', 'G', 'B', 'D') },
  Ambarre: {
    name: 'Am', frets: [5, 7, 7, 5, 5, 5], fingers: [1, 3, 4, 1, 1, 1],
    barre: { fret: 5, from: 0, to: 5 }, tones: pcs('A', 'C', 'E'),
  },
  Abarre: {
    name: 'A', frets: [5, 7, 7, 6, 5, 5], fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 5, from: 0, to: 5 }, tones: pcs('A', 'C#', 'E'),
  },
  Cm: {
    name: 'Cm', frets: [-1, 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: 3, from: 1, to: 5 }, tones: pcs('C', 'D#', 'G'),
  },
  Dbarre: {
    name: 'D', frets: [-1, 5, 7, 7, 7, 5], fingers: [0, 1, 2, 3, 4, 1],
    barre: { fret: 5, from: 1, to: 5 }, tones: pcs('D', 'F#', 'A'),
  },
  CE8: {
    name: 'C (E shape)', frets: [8, 10, 10, 9, 8, 8], fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 8, from: 0, to: 5 }, tones: pcs('C', 'E', 'G'),
  },
};

/** Root pitch class from a chord name such as "F#m", "Bb", "A5", "G (barre)". */
export function rootOf(name: string) {
  const m = /^([A-G])([#b]?)/.exec(name);
  if (!m) return -1;
  const base = NOTE_NAMES.indexOf(m[1] as NoteName);
  return (base + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12;
}

/** MIDI notes sounded by a chord shape, low to high. */
export function chordMidi(shape: ChordShape): number[] {
  return shape.frets.flatMap((f, s) => (f < 0 ? [] : [fretMidi(s, f)]));
}

/** A minor pentatonic, box 1 at the 5th fret. */
export const A_MINOR_PENT_BOX1: Pos[] = [
  { s: 0, f: 5 }, { s: 0, f: 8 }, { s: 1, f: 5 }, { s: 1, f: 7 }, { s: 2, f: 5 }, { s: 2, f: 7 },
  { s: 3, f: 5 }, { s: 3, f: 7 }, { s: 4, f: 5 }, { s: 4, f: 8 }, { s: 5, f: 5 }, { s: 5, f: 8 },
];
/** A minor pentatonic, box 2 (8th–10th fret). */
export const A_MINOR_PENT_BOX2: Pos[] = [
  { s: 0, f: 8 }, { s: 0, f: 10 }, { s: 1, f: 7 }, { s: 1, f: 10 }, { s: 2, f: 7 }, { s: 2, f: 10 },
  { s: 3, f: 7 }, { s: 3, f: 9 }, { s: 4, f: 8 }, { s: 4, f: 10 }, { s: 5, f: 8 }, { s: 5, f: 10 },
];
/** G major scale, one position (2nd–5th fret), 6th-string root pattern. */
export const G_MAJOR_POS: Pos[] = [
  { s: 0, f: 3 }, { s: 0, f: 5 }, { s: 1, f: 2 }, { s: 1, f: 3 }, { s: 1, f: 5 },
  { s: 2, f: 2 }, { s: 2, f: 4 }, { s: 2, f: 5 }, { s: 3, f: 2 }, { s: 3, f: 4 }, { s: 3, f: 5 },
  { s: 4, f: 3 }, { s: 4, f: 5 }, { s: 5, f: 2 }, { s: 5, f: 3 }, { s: 5, f: 5 },
];

/** A blues scale (minor pentatonic + the flat 5 "blue note"), 5th position. */
export const A_BLUES: Pos[] = [
  { s: 0, f: 5 }, { s: 0, f: 8 }, { s: 1, f: 5 }, { s: 1, f: 6 }, { s: 1, f: 7 }, { s: 2, f: 5 }, { s: 2, f: 7 },
  { s: 3, f: 5 }, { s: 3, f: 7 }, { s: 3, f: 8 }, { s: 4, f: 5 }, { s: 4, f: 8 }, { s: 5, f: 5 }, { s: 5, f: 8 },
];
/** B minor pentatonic, box 1 at the 7th fret — a classic slow-solo key. */
export const B_MINOR_PENT: Pos[] = [
  { s: 0, f: 7 }, { s: 0, f: 10 }, { s: 1, f: 7 }, { s: 1, f: 9 }, { s: 2, f: 7 }, { s: 2, f: 9 },
  { s: 3, f: 7 }, { s: 3, f: 9 }, { s: 4, f: 7 }, { s: 4, f: 10 }, { s: 5, f: 7 }, { s: 5, f: 10 },
];
/** E Phrygian dominant in open position: E F G# A B C D — the "filmi" Middle-Eastern/Indian colour. */
export const E_PHRYGIAN_DOM: Pos[] = [
  { s: 0, f: 0 }, { s: 0, f: 1 }, { s: 0, f: 4 }, { s: 1, f: 0 }, { s: 1, f: 2 }, { s: 1, f: 3 },
  { s: 2, f: 0 }, { s: 2, f: 2 }, { s: 2, f: 3 }, { s: 3, f: 1 }, { s: 3, f: 2 },
  { s: 4, f: 0 }, { s: 4, f: 1 }, { s: 4, f: 3 }, { s: 5, f: 0 },
];
