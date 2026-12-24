import { describe, it, expect } from 'vitest';
import { STAGES, EVERY_LESSON, findAnyLesson } from '../src/content';
import { GENRES } from '../src/content/genres';
import { CHORDS, fretMidi, pitchClass, chordMidi } from '../src/content/theory';
import type { Step, Visual } from '../src/content/types';
import { AMP_PRESETS as PRESETS } from '../src/content/gear';
import { PART_INFO } from '../src/components/guitar/Anatomy';
import { recommendStyle, AMP_PRESETS } from '../src/content/gear';

const allSteps: [string, Step][] = [
  ...EVERY_LESSON.flatMap((l) => l.steps.map((s) => [l.id, s] as [string, Step])),
  ...STAGES.flatMap((st) => st.test.map((s) => [`${st.id}-test`, s] as [string, Step])),
];

function checkVisual(v: Visual) {
  if (v.kind === 'chords') for (const c of v.chords) expect(CHORDS[c]).toBeDefined();
  if (v.kind === 'chord') expect(CHORDS[v.chord]).toBeDefined();
  if (v.kind === 'guitar') for (const part of [...(v.labels ?? []), ...(v.highlight ? [v.highlight] : [])]) expect(PART_INFO[part]).toBeDefined();
  if (v.kind === 'amp') expect(PRESETS.find((p) => p.id === v.preset)).toBeDefined();
  if (v.kind === 'strum') expect([4, 6, 8, 12, 16]).toContain(v.pattern.replace(/\s/g, '').length);
  if (v.kind === 'fretboard' || v.kind === 'tab') for (const n of (v.kind === 'fretboard' ? v.marks : v.notes)) { expect(n.s).toBeGreaterThanOrEqual(0); expect(n.s).toBeLessThan(6); expect(n.f).toBeGreaterThanOrEqual(0); }
}

describe('stepwise course', () => {
  const lessons = STAGES.flatMap((st) => st.units.flatMap((u) => u.lessons));
  it('has a substantial, ordered course in three stages', () => {
    expect(STAGES.map((s) => s.level)).toEqual(['Basics', 'Intermediate', 'Advanced']);
    expect(lessons.length).toBeGreaterThanOrEqual(45);
    expect(STAGES[0].units.flatMap((u) => u.lessons).length).toBeGreaterThanOrEqual(20);
  });
  it('starts from absolute zero: parts, amp, tuning, posture, pick and fretting before the first chord', () => {
    const first = STAGES[0].units[0].lessons.map((l) => l.id);
    expect(first.slice(0, 6)).toEqual(['b-parts', 'b-amp', 'b-tune', 'b-posture', 'b-pick', 'b-fret']);
    expect(STAGES[0].units[1].lessons[0].id).toBe('b-em');
  });
  it.each(lessons.map((l) => [l.id, l] as const))('%s teaches, gives practice and says when to move on', (_id, l) => {
    expect(l.goal?.length ?? 0).toBeGreaterThan(10);
    expect(l.minutes ?? 0).toBeGreaterThan(0);
    expect(l.steps.some((s) => s.t === 'explain')).toBe(true);
    expect(l.steps.filter((s) => s.t === 'checklist').length).toBe(1);
    expect(l.steps[l.steps.length - 1].t).toBe('checklist');
    // Every lesson about playing has something to practise with a timer.
    if (!['b-parts', 'b-read', 'a-keys', 'a-tone'].includes(l.id)) expect(l.steps.some((s) => s.t === 'practice')).toBe(true);
  });
  it('every unit has a goal and every stage a checkpoint', () => {
    for (const st of STAGES) {
      expect(st.test.length).toBeGreaterThanOrEqual(8);
      for (const u of st.units) expect(u.goal?.length ?? 0).toBeGreaterThan(10);
    }
  });
  it('one-minute-changes drills use a consistent id per chord pair', () => {
    const omc = allSteps.flatMap(([, s]) => (s.t === 'practice' && s.log?.id.startsWith('omc-') ? [s.log] : []));
    expect(omc.length).toBeGreaterThan(10);
    for (const l of omc) expect(l.unit).toBe('changes');
  });
});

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
    if ('visual' in s && s.visual) checkVisual(s.visual);
    if (s.t === 'explain' && s.how) { expect(s.how.length).toBeGreaterThan(1); for (const h of s.how) expect(h.trim().length).toBeGreaterThan(5); }
    if (s.t === 'mistakes') { expect(s.items.length).toBeGreaterThan(0); for (const m of s.items) { expect(m.problem.length).toBeGreaterThan(5); expect(m.fix.length).toBeGreaterThan(5); } }
    if (s.t === 'practice') {
      expect(s.seconds).toBeGreaterThanOrEqual(30);
      expect(s.how.length).toBeGreaterThan(0);
      if (s.bpm) { expect(s.bpm).toBeGreaterThanOrEqual(40); expect(s.bpm).toBeLessThanOrEqual(220); }
      if (s.log) expect(s.log.id).toMatch(/^[a-z0-9-]+$/);
    }
    if (s.t === 'checklist') expect(s.items.length).toBeGreaterThan(0);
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
