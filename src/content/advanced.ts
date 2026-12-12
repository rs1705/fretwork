import type { Stage } from './types';
import { A_MINOR_PENT_BOX1, CHORDS, G_MAJOR_POS, chordMidi, fretMidi } from './theory';

const strum = (c: string) => ({ midi: chordMidi(CHORDS[c]), chord: true });
const seq = (ps: { s: number; f: number }[]) => ({ midi: ps.map((p) => fretMidi(p.s, p.f)), seq: true });

export const advanced: Stage = {
  id: 'advanced',
  title: 'Lead and expression',
  level: 'Advanced',
  paint: 'pink',
  blurb: 'Bends, the whole neck, modes and improvising with intent.',
  units: [
    {
      id: 'a-expr',
      title: 'Expression',
      lessons: [
        {
          id: 'a-bends',
          title: 'String bending',
          summary: 'Push the string to reach a target pitch.',
          steps: [
            {
              t: 'explain', title: 'Bends have a target',
              body: 'A bend pushes the string across the fretboard to raise its pitch. A **whole-step bend** raises it by two frets’ worth. Always bend **to a note** — check by playing the target fret first, then bending to match it.',
              visual: { kind: 'tab', notes: [{ s: 3, f: 9 }, { s: 3, f: 7, tech: 'b9' }] },
              sound: { midi: [64, 62, 64], seq: true },
            },
            {
              t: 'explain', title: 'Use three fingers',
              body: 'Put finger 3 on the bending fret with fingers 1 and 2 behind it on the same string. Push from the wrist like turning a doorknob, not from the fingertip.',
            },
            {
              t: 'choice', prompt: 'A whole-step bend from the 7th fret should sound like which fret?',
              options: [{ label: '8th' }, { label: '9th' }, { label: '10th' }], answer: 1,
            },
            { t: 'play-note', prompt: 'Play the target first: 9th fret on the G string.', target: { s: 3, f: 9 } },
            {
              t: 'play-note', prompt: 'Now bend the 7th fret of the G string up a whole step until it matches.',
              target: { s: 3, f: 7 }, bendTo: fretMidi(3, 9), tip: 'The meter goes green when the bend reaches pitch.',
            },
            {
              t: 'play-note', prompt: 'Half-step bend: B string 8th fret, up to the pitch of the 9th.',
              target: { s: 4, f: 8 }, bendTo: fretMidi(4, 9),
            },
          ],
        },
        {
          id: 'a-vibrato',
          title: 'Vibrato and clean technique',
          summary: 'Make notes sing and keep unused strings quiet.',
          steps: [
            {
              t: 'explain', title: 'Vibrato',
              body: 'Vibrato is a series of tiny, even bends — release, bend, release. Aim for a steady pulse, like eighth notes at 90 bpm. Slow, wide vibrato sounds vocal; fast and narrow sounds nervous.',
            },
            {
              t: 'rhythm', prompt: 'Practise even vibrato: push the string on every tap.', bpm: 90,
              pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 1, tip: 'Hold the 7th fret of the G string and push in time.',
            },
            {
              t: 'explain', title: 'Muting what you are not playing',
              body: 'With distortion, every string you are not playing can howl. The **picking hand palm** mutes the strings below. The **fretting hand fingertip and underside** mute the strings above.',
            },
            {
              t: 'choice', prompt: 'Which strings does your fretting hand usually mute?',
              options: [{ label: 'Thinner strings below the note' }, { label: 'Thicker strings above the note' }, { label: 'None' }], answer: 0,
              why: 'The underside of your fretting finger rests on the thinner strings; your picking palm handles the thicker ones.',
            },
          ],
        },
      ],
    },
    {
      id: 'a-neck',
      title: 'The whole neck',
      lessons: [
        {
          id: 'a-major',
          title: 'The major scale',
          summary: 'The pattern behind every key.',
          steps: [
            {
              t: 'explain', title: 'Whole and half steps',
              body: 'A major scale is built from the pattern **W W H W W W H** (whole = 2 frets, half = 1 fret). From G: G A B C D E F# G.',
              visual: { kind: 'fretboard', marks: G_MAJOR_POS, frets: [1, 7], label: 'note', roots: [7] },
              sound: seq(G_MAJOR_POS.slice(0, 8)),
            },
            { t: 'order', prompt: 'Build the major-scale step pattern.', answer: ['W', 'W', 'H', 'W', 'W', 'W', 'H'] },
            {
              t: 'order', prompt: 'Spell G major.', answer: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'], extra: ['F'],
            },
            {
              t: 'play-seq', prompt: 'Play one octave of G major from the low E string.',
              notes: G_MAJOR_POS.slice(0, 8),
              visual: { kind: 'fretboard', marks: G_MAJOR_POS, frets: [1, 7], label: 'note', roots: [7] },
            },
          ],
        },
        {
          id: 'a-caged',
          title: 'Octaves and CAGED',
          summary: 'Find any note anywhere.',
          steps: [
            {
              t: 'explain', title: 'Octave shapes',
              body: 'From a note on the low E string, the same note an octave up is **two strings over, two frets up**. From the D string, it is two strings over and **three** frets up, because the B string is tuned differently.',
              visual: { kind: 'fretboard', marks: [{ s: 0, f: 5 }, { s: 2, f: 7 }, { s: 4, f: 10 }], frets: [3, 12], label: 'note' },
            },
            {
              t: 'fret', prompt: 'C is on the 8th fret of the low E. Tap the C one octave higher.',
              targets: [{ s: 2, f: 10 }], frets: [5, 12], marks: [{ s: 0, f: 8 }],
            },
            {
              t: 'explain', title: 'CAGED',
              body: 'The open chord shapes **C, A, G, E, D** can be moved up the neck with a barre. Linked together, they tile the entire fretboard for any chord. You already know two: the E-shape and A-shape barre chords.',
              visual: { kind: 'chords', chords: ['C', 'A', 'G', 'E', 'D'] },
            },
            {
              t: 'choice', prompt: 'An A-shape barre chord at the 5th fret is which chord?',
              options: [{ label: 'D' }, { label: 'E' }, { label: 'A' }], answer: 0, why: 'The root is on the A string — 5th fret of the A string is D.',
            },
            {
              t: 'choice', prompt: 'An E-shape barre chord at the 8th fret is which chord?',
              options: [{ label: 'C' }, { label: 'B' }, { label: 'D' }], answer: 0,
            },
          ],
        },
      ],
    },
    {
      id: 'a-improv',
      title: 'Modes and improvising',
      lessons: [
        {
          id: 'a-modes',
          title: 'A first look at modes',
          summary: 'Same notes, different home.',
          steps: [
            {
              t: 'explain', title: 'Modes are a change of home note',
              body: 'Play the notes of C major but treat **D** as home and you get **D Dorian** — minor, with a bright 6th. Treat **G** as home and you get **G Mixolydian** — major, with a bluesy flat 7th.',
            },
            {
              t: 'choice', prompt: 'Which mode sounds major with a flat 7th?',
              options: [{ label: 'Dorian' }, { label: 'Mixolydian' }, { label: 'Ionian' }], answer: 1,
            },
            {
              t: 'choice', prompt: 'D Dorian uses the same notes as which major scale?',
              options: [{ label: 'D major' }, { label: 'C major' }, { label: 'G major' }], answer: 1,
            },
            {
              t: 'explain', title: 'Hear the colour',
              body: 'Over a **Dm – G** vamp, the B note is what makes it Dorian. Over **G – F**, the F note makes it Mixolydian.',
              sound: strum('Dm'),
            },
          ],
        },
        {
          id: 'a-improv-1',
          title: 'Improvising with targets',
          summary: 'Land on chord tones and phrase like a singer.',
          steps: [
            {
              t: 'explain', title: 'Target chord tones',
              body: 'When the chord changes, land on a note **in that chord**. Over Am, aim for A, C or E. Over G, aim for G, B or D. The pentatonic gets you around; the targets make it sound intentional.',
              visual: { kind: 'chords', chords: ['Am', 'G'] },
            },
            {
              t: 'choice', prompt: 'The backing switches to C. Which note is the strongest target?',
              options: [{ label: 'E' }, { label: 'F' }, { label: 'B' }], answer: 0, why: 'C major is C, E and G.',
            },
            {
              t: 'explain', title: 'Call and response',
              body: 'Play a short phrase, then leave space as long as the phrase. Repeat it with one change. Space is what separates a solo from a scale exercise.',
            },
            {
              t: 'play-seq', prompt: 'Phrase: G string 7, B string 5, B string 8, high e 5 — end on the root.',
              notes: [{ s: 3, f: 7 }, { s: 4, f: 5 }, { s: 4, f: 8 }, { s: 5, f: 5 }],
              visual: { kind: 'fretboard', marks: A_MINOR_PENT_BOX1, frets: [3, 10], label: 'none', roots: [9] },
            },
            {
              t: 'rhythm', prompt: 'Phrase in time: play on 1, 2 and 3, rest on 4.', bpm: 84, pattern: [0, 1, 2], bars: 2,
            },
          ],
        },
      ],
    },
    {
      id: 'a-tech',
      title: 'Technique and tone',
      lessons: [
        {
          id: 'a-picking',
          title: 'Alternate and economy picking',
          summary: 'Clean, fast, efficient picking.',
          steps: [
            {
              t: 'explain', title: 'Alternate picking',
              body: 'Strict **down–up–down–up**, even when you change strings. It keeps your timing locked because your hand moves like a pendulum.',
            },
            {
              t: 'rhythm', prompt: 'Alternate pick eighth notes at 100 bpm.', bpm: 100,
              pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 2, strums: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
            },
            {
              t: 'explain', title: 'Economy picking',
              body: 'When you cross to the next string in the same direction, let the pick **sweep through** in one motion instead of reversing. Use it for three-notes-per-string runs.',
            },
            {
              t: 'choice', prompt: 'Moving to a thinner string after a downstroke, economy picking uses…',
              options: [{ label: 'Another downstroke' }, { label: 'An upstroke' }], answer: 0,
            },
          ],
        },
        {
          id: 'a-fx',
          title: 'Effects and tone',
          summary: 'What the pedals do and where they go.',
          steps: [
            {
              t: 'explain', title: 'The usual chain',
              body: 'Guitar → **tuner** → **wah / filter** → **overdrive** → **modulation** (chorus, phaser) → **delay** → **reverb** → amp. Drives shape the core sound; time effects go last so they repeat the finished tone.',
            },
            {
              t: 'order', prompt: 'Put these pedals in the usual order.',
              answer: ['Tuner', 'Wah', 'Overdrive', 'Chorus', 'Delay', 'Reverb'],
            },
            {
              t: 'choice', prompt: 'Which effect repeats what you play?',
              options: [{ label: 'Overdrive' }, { label: 'Delay' }, { label: 'Wah' }], answer: 1,
            },
            {
              t: 'choice', prompt: 'A lead sounds thin. What is the first thing to try?',
              options: [{ label: 'Neck pickup and a touch more gain' }, { label: 'Turn treble to max' }, { label: 'Add more reverb' }], answer: 0,
            },
          ],
        },
      ],
    },
  ],
  test: [
    { ref: 'a-expr', t: 'play-note', prompt: 'Bend the 7th fret of the G string up a whole step.', target: { s: 3, f: 7 }, bendTo: fretMidi(3, 9) },
    { ref: 'a-expr', t: 'choice', prompt: 'A half-step bend raises the pitch by…', options: [{ label: 'One fret' }, { label: 'Two frets' }], answer: 0 },
    { ref: 'a-neck', t: 'order', prompt: 'Build the major-scale step pattern.', answer: ['W', 'W', 'H', 'W', 'W', 'W', 'H'] },
    { ref: 'a-neck', t: 'fret', prompt: 'A is on the 5th fret of the low E. Tap the A one octave higher.', targets: [{ s: 2, f: 7 }], frets: [3, 12], marks: [{ s: 0, f: 5 }] },
    { ref: 'a-neck', t: 'play-seq', prompt: 'Play one octave of G major.', notes: G_MAJOR_POS.slice(0, 8) },
    { ref: 'a-improv', t: 'choice', prompt: 'G Mixolydian has which characteristic note?', options: [{ label: 'F natural' }, { label: 'F#' }, { label: 'C#' }], answer: 0 },
    { ref: 'a-improv', t: 'choice', prompt: 'Over a G chord, which note is a chord tone?', options: [{ label: 'B' }, { label: 'C' }, { label: 'A' }], answer: 0 },
    { ref: 'a-tech', t: 'rhythm', prompt: 'Alternate pick eighth notes at 110 bpm.', bpm: 110, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 2 },
    { ref: 'a-tech', t: 'choice', prompt: 'Reverb usually goes…', options: [{ label: 'First in the chain' }, { label: 'Last in the chain' }], answer: 1 },
  ],
};
