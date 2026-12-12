import { describe, it, expect } from 'vitest';
import { STAGES, EVERY_LESSON, findAnyLesson } from '../src/content';
import { GENRES } from '../src/content/genres';
import { CHORDS, fretMidi, pitchClass, chordMidi } from '../src/content/theory';
import type { Step } from '../src/content/types';
import { recommendStyle, AMP_PRESETS } from '../src/content/gear';

const allSteps: [string, Step][] = [
  ...EVERY_LESSON.flatMap((l) => l.steps.map((s) => [l.id, s] as [string, Step])),
  ...STAGES.flatMap((st) => st.test.map((s) => [`${st.id}-test`, s] as [string, Step])),
];

describe('curriculum data', () => {
  it('has unique lesson ids across the path and genre tracks', () => {
    const ids = EVERY_LESSON.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has 3 genre tracks with several lessons each, covering every level', () => {
    expect(GENRES.map((g) => g.id)).toEqual(['blues', 'floyd', 'bollywood']);
    for (const g of GENRES) {
      expect(g.lessons.length).toBeGreaterThanOrEqual(5);
      expect(new Set(g.lessons.map((l) => l.level))).toEqual(new Set(['Basics', 'Intermediate', 'Advanced']));
    }
  });
  it.each(allSteps)('%s: step is well-formed', (_id, s) => {
    if (s.t === 'choice') { expect(s.answer).toBeGreaterThanOrEqual(0); expect(s.answer).toBeLessThan(s.options.length); }
    if (s.t === 'choice') for (const o of s.options) if (o.chord) expect(CHORDS[o.chord]).toBeDefined();
    if (s.t === 'play-chord') expect(CHORDS[s.chord]).toBeDefined();
    if (s.t === 'order') { expect(s.answer.length).toBeGreaterThan(1); for (const x of s.extra ?? []) expect(s.answer).not.toContain(x); }
    if (s.t === 'fret') expect(s.targets.length).toBeGreaterThan(0);
    if (s.t === 'rhythm') for (const b of s.pattern) expect(b).toBeLessThan(s.beatsPerBar ?? 4);
    if (s.t === 'rhythm') for (const i of s.accents ?? []) expect(s.pattern[i]).toBeDefined();
    if (s.t === 'play-note' && s.bendTo !== undefined) {
      const up = s.bendTo - fretMidi(s.target.s, s.target.f);
      expect(up === 1 || up === 2).toBe(true); // half- or whole-step bends only
    }
    if ((s.t === 'explain' || s.t === 'choice') && s.visual?.kind === 'chords') for (const c of s.visual.chords) expect(CHORDS[c]).toBeDefined();
    if ((s.t === 'explain' || s.t === 'choice') && s.visual?.kind === 'chord') expect(CHORDS[s.visual.chord]).toBeDefined();
  });
  it('chord shapes sound the chord they are named after', () => {
    for (const c of Object.values(CHORDS)) {
      const pcs = new Set(chordMidi(c).map(pitchClass));
      expect([...pcs].sort()).toEqual([...new Set(c.tones)].sort());
    }
  });
  it('finds genre lessons and links to the next one', () => {
    const r = findAnyLesson('g-blues-12bar')!;
    expect(r.paint).toBe('blue');
    expect(r.nextId).toBe('g-blues-shuffle');
    expect(r.home).toBe('/genre/blues');
    expect(findAnyLesson('g-bolly-ornament')!.nextId).toBeUndefined();
  });
});

describe('style finder', () => {
  it('points Floyd and blues fans with bright taste to an S-style', () => {
    const r = recommendStyle({ genres: ['floyd', 'blues'], place: 'headphones', sound: 'bright' });
    expect(r.guitar).toBe('s');
    expect(r.pedals).toContain('Delay');
    expect(r.tracks).toEqual(['floyd', 'blues']);
    expect(r.preset).toBe('floyd-lead');
  });
  it('points metal fans who like warm tone to humbuckers', () => {
    const r = recommendStyle({ genres: ['metal'], place: 'stage', sound: 'warm' });
    expect(['lp', 'superstrat']).toContain(r.guitar);
    expect(r.pedals).toContain('Noise gate');
    expect(r.strings).toMatch(/10/);
  });
  it('suggests an electro-acoustic as a second guitar for Bollywood sing-alongs, never as the main pick', () => {
    const r = recommendStyle({ genres: ['bollywood'], place: 'singalong', sound: 'bright' });
    expect(r.guitar).not.toBe('acoustic');
    expect(r.runnerUp).toBe('acoustic');
    expect(r.preset).toBe('film-clean');
  });
  it('favours the all-rounder for very mixed taste', () => {
    expect(recommendStyle({ genres: ['bollywood', 'metal', 'floyd'], place: 'friends', sound: 'both' }).guitar).toBe('superstrat');
  });
  it('every preset references valid knob values', () => {
    for (const p of AMP_PRESETS) for (const v of Object.values(p.knobs)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(10); }
  });
});
