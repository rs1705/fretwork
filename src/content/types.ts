import type { Pos } from './theory';
import type { Mark } from '../components/Fretboard';
import type { TabNote } from '../components/Diagrams';
import type { AnatomyView, Part } from '../components/guitar/Anatomy';
import type { ModelId } from '../components/guitar/Guitars';

export type GuitarPart = Part;

export type Visual =
  | { kind: 'chord'; chord: string }
  | { kind: 'chords'; chords: string[] }
  | {
      kind: 'fretboard'; marks: Mark[]; frets?: [number, number]; label?: 'note' | 'none' | 'finger';
      roots?: number[]; muted?: number[]; strings?: number[];
    }
  | { kind: 'tab'; notes: TabNote[]; counts?: string[]; perBar?: number }
  | { kind: 'guitar'; highlight?: Part; labels?: Part[]; view?: AnatomyView }
  | { kind: 'model'; model: ModelId }
  | { kind: 'hand' }
  | { kind: 'pick' }
  | { kind: 'posture' }
  | { kind: 'tuning' }
  | { kind: 'strum'; pattern: string; accents?: number[] }
  | { kind: 'amp'; preset: string };

/** Something the learner can hear. Midi list strummed together when `chord` is true. */
export type Sound = { midi: number[]; chord?: boolean; seq?: boolean };

interface Base {
  /** Unit id this step practises; used to point at weak spots after a test. */
  ref?: string;
}

/** A timed exercise the learner plays on the guitar. */
export interface PracticeItem {
  title: string;
  /** What to do, step by step. */
  how: string[];
  seconds: number;
  /** Metronome tempo to suggest (the learner can change it). */
  bpm?: number;
  visual?: Visual;
  /** Ask for a result at the end, e.g. how many chord changes in a minute. */
  log?: { id: string; label: string; unit: string; target?: number };
}

export type Step = Base & (
  | {
      t: 'explain'; title: string; body: string; visual?: Visual; sound?: Sound;
      /** Numbered how-to steps, shown under the body. */
      how?: string[];
      /** Short caption under the visual. */
      caption?: string;
    }
  | { t: 'mistakes'; title?: string; items: { problem: string; fix: string }[]; visual?: Visual }
  | ({ t: 'practice' } & PracticeItem)
  | { t: 'checklist'; title?: string; items: string[] }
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
/** Steps that teach rather than test; shown in the lesson notes. */
export const TEACHING_STEPS: StepType[] = ['explain', 'mistakes', 'practice', 'checklist'];

export type Paint = 'blue' | 'green' | 'pink' | 'violet' | 'saffron';

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  steps: Step[];
  /** What the learner can do after this lesson. */
  goal?: string;
  /** Rough length including practice, in minutes. */
  minutes?: number;
}
export interface Unit { id: string; title: string; lessons: Lesson[]; goal?: string }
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
