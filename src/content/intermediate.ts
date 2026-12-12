import type { Stage } from './types';
import { A_MINOR_PENT_BOX1, A_MINOR_PENT_BOX2, CHORDS, chordMidi, fretMidi } from './theory';

const strum = (c: string) => ({ midi: chordMidi(CHORDS[c]), chord: true });
const boxUp = A_MINOR_PENT_BOX1;
const roots1 = [{ s: 0, f: 5 }, { s: 2, f: 7 }, { s: 5, f: 5 }];

export const intermediate: Stage = {
  id: 'intermediate',
  title: 'Riffs and rhythm',
  level: 'Intermediate',
  paint: 'green',
  blurb: 'Power chords, barre chords and your first lead playing.',
  units: [
    {
      id: 'i-power',
      title: 'Power chords',
      lessons: [
        {
          id: 'i-power-1',
          title: 'One shape, every chord',
          summary: 'The root-and-fifth shape behind most rock riffs.',
          steps: [
            {
              t: 'explain', title: 'Root and fifth',
              body: 'A power chord is just two notes: the **root** and the **fifth**, often with the root doubled on top. It is neither major nor minor, which is why it sounds great with distortion.\n\nFinger 1 on the root, finger 3 (or 4) two frets higher on the next string, finger 4 on the string after that.',
              visual: { kind: 'chord', chord: 'G5' }, sound: strum('G5'),
            },
            {
              t: 'choice', prompt: 'Which two notes make up a power chord?',
              options: [{ label: 'Root and third' }, { label: 'Root and fifth' }, { label: 'Root and seventh' }], answer: 1,
            },
            {
              t: 'explain', title: 'Find the root on the low E',
              body: 'Slide the same shape along the neck and the chord name follows the note under finger 1. On the low E string: fret 3 is **G**, fret 5 is **A**, fret 8 is **C**.',
              visual: { kind: 'fretboard', marks: [{ s: 0, f: 3 }, { s: 0, f: 5 }, { s: 0, f: 8 }], frets: [0, 10], label: 'note' },
            },
            {
              t: 'fret', prompt: 'Tap where A5 has its root on the low E string.', targets: [{ s: 0, f: 5 }], frets: [0, 10],
              why: 'A on the low E is at the 5th fret.',
            },
            { t: 'play-chord', chord: 'G5', tip: 'Only play the two or three low strings. Let your fretting fingers lightly touch the others to mute them.' },
            { t: 'play-chord', chord: 'A5' },
            {
              t: 'rhythm', prompt: 'Chug palm-muted A5 in eighth notes.',
              bpm: 90, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 1, strums: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
            },
          ],
        },
        {
          id: 'i-riffs',
          title: 'Your first riff',
          summary: 'Move power chords in time.',
          steps: [
            {
              t: 'explain', title: 'Roots on the A string too',
              body: 'The same shape works with the root on the **A string**. The 3rd fret of the A string is **C**, so this is C5.',
              visual: { kind: 'chord', chord: 'C5' }, sound: strum('C5'),
            },
            {
              t: 'fret', prompt: 'Tap the root of C5 on the A string.', targets: [{ s: 1, f: 3 }], frets: [0, 8],
            },
            { t: 'play-chord', chord: 'C5' },
            {
              t: 'explain', title: 'Riff: “Low Gear”',
              body: 'An original riff for you: **E5 – G5 – A5**, two chugs each, then let A5 ring. Keep the shape locked and move from the elbow.',
              visual: { kind: 'tab', notes: [{ s: 0, f: 0 }, { s: 0, f: 0 }, { s: 0, f: 3 }, { s: 0, f: 3 }, { s: 0, f: 5 }, { s: 0, f: 5 }] },
              sound: { midi: [40, 40, 43, 43, 45, 45], seq: true },
            },
            {
              t: 'play-seq', prompt: 'Play the root notes of the riff: E, G, A on the low E string.',
              notes: [{ s: 0, f: 0 }, { s: 0, f: 3 }, { s: 0, f: 5 }],
            },
            {
              t: 'rhythm', prompt: 'Play the riff in time: two chugs per chord, ring on beat 4.',
              bpm: 80, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3], bars: 2,
            },
          ],
        },
      ],
    },
    {
      id: 'i-barre',
      title: 'Barre chords',
      lessons: [
        {
          id: 'i-barre-e',
          title: 'E-shape barre chords',
          summary: 'The F chord, and every major chord after it.',
          steps: [
            {
              t: 'explain', title: 'Your finger becomes the nut',
              body: 'Lay finger 1 flat across all six strings at a fret. Then make an **E chord shape** in front of it with fingers 2, 3 and 4. At the 1st fret that is **F**.',
              visual: { kind: 'chord', chord: 'F' }, sound: strum('F'),
            },
            {
              t: 'explain', title: 'Tips that actually help',
              body: 'Roll finger 1 slightly onto its bony edge. Keep your thumb low behind the neck. Pull back gently with your arm instead of squeezing harder. It takes a couple of weeks — buzzing is normal at first.',
            },
            { t: 'play-chord', chord: 'F', tip: 'Strum slowly, then pick each string to find the buzzing one.' },
            {
              t: 'choice', prompt: 'You slide the F shape up to the 3rd fret. What chord is it now?',
              options: [{ label: 'A' }, { label: 'G' }, { label: 'F#' }], answer: 1, why: 'The root is on the low E string — 3rd fret is G.',
            },
            { t: 'play-chord', chord: 'Gbarre', prompt: 'Play G as a barre chord at the 3rd fret.' },
            {
              t: 'explain', title: 'Minor version',
              body: 'Lift finger 2 to turn the E shape into an Em shape. At the 2nd fret that is **F#m**.',
              visual: { kind: 'chord', chord: 'Fsm' }, sound: strum('Fsm'),
            },
            { t: 'play-chord', chord: 'Fsm' },
          ],
        },
        {
          id: 'i-barre-a',
          title: 'A-shape barre chords',
          summary: 'Roots on the A string: Bm, B and C.',
          steps: [
            {
              t: 'explain', title: 'Bm',
              body: 'Barre the 2nd fret from the A string down. Fingers 3 and 4 go on the 4th fret, finger 2 on the B string at the 3rd fret. Skip the low E.',
              visual: { kind: 'chord', chord: 'Bm' }, sound: strum('Bm'),
            },
            { t: 'play-chord', chord: 'Bm' },
            {
              t: 'explain', title: 'Major A shape',
              body: 'Barre with finger 1, then fingers 2, 3 and 4 line up on the D, G and B strings two frets higher. At the 2nd fret it is **B**; at the 3rd fret it is **C**.',
              visual: { kind: 'chords', chords: ['B', 'Cbarre'] },
            },
            { t: 'play-chord', chord: 'B' },
            {
              t: 'choice', prompt: 'Where is the root of an A-shape barre chord?',
              options: [{ label: 'On the low E string' }, { label: 'On the A string' }, { label: 'On the G string' }], answer: 1,
            },
            {
              t: 'choice', prompt: 'Listen. Major or minor?', sound: strum('Bm'),
              options: [{ label: 'Major' }, { label: 'Minor' }], answer: 1, why: 'Minor chords sound darker. That was Bm.',
            },
          ],
        },
      ],
    },
    {
      id: 'i-lead',
      title: 'Lead basics',
      lessons: [
        {
          id: 'i-pent-1',
          title: 'The minor pentatonic',
          summary: 'The five-note scale behind most rock and blues solos.',
          steps: [
            {
              t: 'explain', title: 'Box 1 in A',
              body: 'Five notes — **A C D E G** — laid out in a box at the 5th fret. Two notes per string. Use finger 1 on the 5th fret and fingers 3 or 4 for the others. The blue dots are **A**, the root.',
              visual: { kind: 'fretboard', marks: boxUp, frets: [3, 10], label: 'none', roots: [9] },
              sound: { midi: boxUp.map((p) => fretMidi(p.s, p.f)), seq: true },
            },
            {
              t: 'order', prompt: 'Spell A minor pentatonic.',
              answer: ['A', 'C', 'D', 'E', 'G'], extra: ['B', 'F'],
            },
            {
              t: 'fret', prompt: 'Tap all three A notes (roots) in the box.', targets: roots1, mode: 'all', frets: [3, 10],
              marks: boxUp, why: 'A sits on the low E 5th fret, D string 7th fret and high e 5th fret.',
            },
            {
              t: 'play-seq', prompt: 'Play box 1 going up, one note at a time.', notes: boxUp,
              visual: { kind: 'fretboard', marks: boxUp, frets: [3, 10], label: 'none', roots: [9] },
              tip: 'Alternate your pick: down, up, down, up.',
            },
            {
              t: 'choice', prompt: 'How many different notes are in a pentatonic scale?',
              options: [{ label: 'Five' }, { label: 'Six' }, { label: 'Seven' }], answer: 0,
            },
          ],
        },
        {
          id: 'i-legato',
          title: 'Hammer-ons, pull-offs, slides',
          summary: 'Connect notes without picking each one.',
          steps: [
            {
              t: 'explain', title: 'Hammer-on (h)',
              body: 'Pick a note, then **slam** another finger down higher on the same string to sound a second note without picking. In tab: **5h7**.',
              visual: { kind: 'tab', notes: [{ s: 3, f: 5 }, { s: 3, f: 7, tech: 'h' }] },
              sound: { midi: [60, 62], seq: true },
            },
            {
              t: 'explain', title: 'Pull-off (p) and slide (/)',
              body: 'A **pull-off** is the reverse: pick the higher note and flick that finger off, sideways, so the lower note sounds. **7p5**.\n\nA **slide** keeps pressure on and glides to the new fret. **5/7** slides up, **7\\5** slides down.',
              visual: { kind: 'tab', notes: [{ s: 3, f: 7 }, { s: 3, f: 5, tech: 'p' }, { s: 2, f: 5 }, { s: 2, f: 7, tech: '/' }] },
            },
            {
              t: 'choice', prompt: 'What does 5h7 mean?',
              options: [{ label: 'Pick fret 5, hammer onto fret 7' }, { label: 'Pick both notes' }, { label: 'Slide from 5 to 7' }], answer: 0,
            },
            {
              t: 'choice', prompt: 'Which symbol means a slide up?',
              options: [{ label: 'p' }, { label: '/' }, { label: 'h' }], answer: 1,
            },
            {
              t: 'play-seq', prompt: 'Hammer on: pick the 5th fret of the G string, then hammer onto the 7th.',
              notes: [{ s: 3, f: 5 }, { s: 3, f: 7 }],
            },
            {
              t: 'play-seq', prompt: 'Pull off: pick the 8th fret of the B string, pull off to the 5th.',
              notes: [{ s: 4, f: 8 }, { s: 4, f: 5 }],
            },
          ],
        },
        {
          id: 'i-pent-2',
          title: 'Box 2 and connecting',
          summary: 'Break out of the first box.',
          steps: [
            {
              t: 'explain', title: 'Box 2',
              body: 'The same five notes continue up the neck. Box 2 starts where box 1’s top notes are — fret 8 on the low E. The two boxes **share notes**, so you can slide between them.',
              visual: { kind: 'fretboard', marks: A_MINOR_PENT_BOX2, frets: [5, 12], label: 'none', roots: [9] },
            },
            {
              t: 'fret', prompt: 'Tap the A note on the D string in box 2.', targets: [{ s: 2, f: 7 }], frets: [5, 12],
              marks: A_MINOR_PENT_BOX2, why: 'The D string’s 7th fret is A — the same root you used in box 1.',
            },
            {
              t: 'fret', prompt: 'Tap the A note on the B string in box 2.', targets: [{ s: 4, f: 10 }], frets: [5, 12], marks: A_MINOR_PENT_BOX2,
            },
            {
              t: 'play-seq', prompt: 'Slide between boxes: G string 5 → 7 → 9, B string 8 → 10.',
              notes: [{ s: 3, f: 5 }, { s: 3, f: 7 }, { s: 3, f: 9 }, { s: 4, f: 8 }, { s: 4, f: 10 }],
            },
          ],
        },
      ],
    },
  ],
  test: [
    { ref: 'i-power', t: 'choice', prompt: 'A power chord contains…', options: [{ label: 'Root and fifth' }, { label: 'Root, third and fifth' }], answer: 0 },
    { ref: 'i-power', t: 'fret', prompt: 'Tap the root of G5 on the low E string.', targets: [{ s: 0, f: 3 }], frets: [0, 10] },
    { ref: 'i-power', t: 'play-chord', chord: 'A5' },
    { ref: 'i-barre', t: 'play-chord', chord: 'F' },
    { ref: 'i-barre', t: 'choice', prompt: 'E-shape barre at the 5th fret is…', options: [{ label: 'G' }, { label: 'A' }, { label: 'C' }], answer: 1 },
    { ref: 'i-barre', t: 'play-chord', chord: 'Bm' },
    { ref: 'i-lead', t: 'order', prompt: 'Spell A minor pentatonic.', answer: ['A', 'C', 'D', 'E', 'G'], extra: ['F', 'B'] },
    { ref: 'i-lead', t: 'play-seq', prompt: 'Play box 1 going up.', notes: boxUp, visual: { kind: 'fretboard', marks: boxUp, frets: [3, 10], label: 'none', roots: [9] } },
    { ref: 'i-lead', t: 'choice', prompt: 'What does 7p5 mean?', options: [{ label: 'Slide 7 to 5' }, { label: 'Pull off from 7 to 5' }, { label: 'Hammer 7 onto 5' }], answer: 1 },
    { ref: 'i-power', t: 'rhythm', prompt: 'Palm-muted eighth-note chugs.', bpm: 100, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 2 },
  ],
};
