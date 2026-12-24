// Small helpers so lesson files read like the instructions they give.
import type { PracticeItem, Sound, Step, Visual } from './types';
import { CHORDS, chordMidi, rootOf, type Pos } from './theory';
import type { Mark } from '../components/Fretboard';

export const strum = (c: string): Sound => ({ midi: chordMidi(CHORDS[c]), chord: true });

type ExplainOpts = Partial<Omit<Extract<Step, { t: 'explain' }>, 't' | 'title' | 'body'>>;
export const explain = (title: string, body: string, o: ExplainOpts = {}): Step => ({ t: 'explain', title, body, ...o });
export const how = (title: string, body: string, steps: string[], visual?: Visual, o: ExplainOpts = {}): Step =>
  ({ t: 'explain', title, body, how: steps, visual, ...o });
export const mistakes = (items: [string, string][], title?: string): Step =>
  ({ t: 'mistakes', title, items: items.map(([problem, fix]) => ({ problem, fix })) });
export const practice = (p: PracticeItem): Step => ({ t: 'practice', ...p });
export const ready = (items: string[], title?: string): Step => ({ t: 'checklist', items, title });
export const pick = (prompt: string, options: string[], answer: number, why?: string, o: { visual?: Visual; sound?: Sound; ref?: string } = {}): Step =>
  ({ t: 'choice', prompt, options: options.map((label) => ({ label })), answer, why, ...o });
export const pickChord = (prompt: string, chords: string[], answer: number, why?: string, ref?: string): Step =>
  ({ t: 'choice', prompt, options: chords.map((chord) => ({ chord })), answer, why, ref });
export const tap = (prompt: string, target: Pos, frets: [number, number] = [0, 5], why?: string, ref?: string): Step =>
  ({ t: 'fret', prompt, targets: [target], frets, why, ref });
export const playChord = (chord: string, tip?: string, ref?: string): Step => ({ t: 'play-chord', chord, tip, ref });
export const playNote = (prompt: string, target: Pos, tip?: string, ref?: string): Step => ({ t: 'play-note', prompt, target, tip, ref });

/** Finger dots for a chord on the fretboard view. */
export function chordMarks(name: string): { marks: Mark[]; muted: number[] } {
  const c = CHORDS[name];
  const marks: Mark[] = [];
  const muted: number[] = [];
  c.frets.forEach((f, s) => {
    if (f < 0) muted.push(s);
    else marks.push({ s, f, finger: c.fingers[s] || undefined });
  });
  return { marks, muted };
}
export const chordBoard = (name: string, frets: [number, number] = [0, 4]): Visual => {
  const { marks, muted } = chordMarks(name);
  return { kind: 'fretboard', marks, muted, frets, label: 'finger', roots: [rootOf(CHORDS[name].name)] };
};

/** The one-minute changes drill for a pair of chords. */
export function minuteChanges(a: string, b: string, target = 30): Step {
  const A = CHORDS[a].name, B = CHORDS[b].name;
  return practice({
    title: `One-minute changes: ${A} ↔ ${B}`,
    how: [
      `Make the ${A} shape and strum once.`,
      `Change to ${B} and strum once. Keep going back and forth until the timer ends.`,
      'Count every chord you land and strum cleanly — speed comes from accuracy, not rushing.',
      'Enter your count. Do this daily: most people gain a few changes every day.',
    ],
    seconds: 60,
    visual: { kind: 'chords', chords: [a, b] },
    log: { id: `omc-${a}-${b}`.toLowerCase(), label: `Changes in one minute (${A} ↔ ${B})`, unit: 'changes', target },
  });
}
