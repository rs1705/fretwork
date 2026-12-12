import type { Pos } from './theory';

export type GuitarPart =
  | 'headstock' | 'tuners' | 'nut' | 'neck' | 'frets' | 'body'
  | 'pickups' | 'bridge' | 'knobs' | 'selector' | 'jack';

export type Visual =
  | { kind: 'chord'; chord: string }
  | { kind: 'chords'; chords: string[] }
  | { kind: 'fretboard'; marks: Pos[]; frets?: [number, number]; label?: 'note' | 'none'; roots?: number[] }
  | { kind: 'tab'; notes: (Pos & { tech?: string })[] }
  | { kind: 'guitar'; highlight?: GuitarPart }
  | { kind: 'hand' };

/** Something the learner can hear. Midi list strummed together when `chord` is true. */
export type Sound = { midi: number[]; chord?: boolean; seq?: boolean };

interface Base {
  /** Unit id this step practises; used to point at weak spots after a test. */
  ref?: string;
}

export type Step = Base & (
  | { t: 'explain'; title: string; body: string; visual?: Visual; sound?: Sound }
  | {
      t: 'choice'; prompt: string; options: { label?: string; chord?: string }[]; answer: number;
      why?: string; visual?: Visual; sound?: Sound;
    }
  | {
      t: 'fret'; prompt: string; targets: Pos[]; mode?: 'any' | 'all';
      frets?: [number, number]; why?: string; marks?: Pos[];
    }
  | { t: 'order'; prompt: string; answer: string[]; extra?: string[]; why?: string }
  | { t: 'play-note'; prompt: string; target: Pos; /** accept a bent note at this pitch */ bendTo?: number; tip?: string }
  | { t: 'play-chord'; chord: string; prompt?: string; tip?: string }
  | { t: 'play-seq'; prompt: string; notes: Pos[]; tip?: string; visual?: Visual }
  | {
      t: 'rhythm'; prompt: string; bpm: number; pattern: number[]; bars: number;
      strums?: ('D' | 'U')[]; tip?: string;
      /** Beats per bar (default 4). Count-in is one bar. */
      beatsPerBar?: number;
      /** Indexes into pattern that are played louder; shown on the pads. */
      accents?: number[];
    }
  | { t: 'tune'; prompt?: string }
);

export type StepType = Step['t'];
export const MIC_STEPS: StepType[] = ['play-note', 'play-chord', 'play-seq', 'tune'];
export const GRADED_STEPS: StepType[] = ['choice', 'fret', 'order', 'play-note', 'play-chord', 'play-seq', 'rhythm'];

export type Paint = 'blue' | 'green' | 'pink' | 'violet' | 'saffron';

export interface Lesson { id: string; title: string; summary: string; steps: Step[] }
export interface Unit { id: string; title: string; lessons: Lesson[] }
export interface Stage {
  id: string;
  title: string;
  level: 'Basics' | 'Intermediate' | 'Advanced';
  blurb: string;
  /** CSS custom paint colour name. */
  paint: Paint;
  units: Unit[];
  test: Step[];
}
