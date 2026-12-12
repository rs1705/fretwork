import type { Stage } from './types';
import { CHORDS, chordMidi } from './theory';

const strum = (c: string) => ({ midi: chordMidi(CHORDS[c]), chord: true });

export const basics: Stage = {
  id: 'basics',
  title: 'First sounds',
  level: 'Basics',
  paint: 'blue',
  blurb: 'From never holding a guitar to strumming seven open chords in time.',
  units: [
    {
      id: 'b-meet',
      title: 'Meet your guitar',
      lessons: [
        {
          id: 'b-parts',
          title: 'Parts of the guitar',
          summary: 'Name the bits you will touch every day.',
          steps: [
            {
              t: 'explain', title: 'This is your electric guitar',
              body: 'The **headstock** holds the tuners. The long **neck** has metal strips called **frets**. The **body** holds the pickups, the bridge and the controls.\n\nTap through the next questions and you will know your way around.',
              visual: { kind: 'guitar' },
            },
            {
              t: 'choice', prompt: 'What is the highlighted part?', visual: { kind: 'guitar', highlight: 'tuners' },
              options: [{ label: 'Tuners' }, { label: 'Pickups' }, { label: 'Bridge' }], answer: 0,
              why: 'Tuners sit on the headstock. Turning one tightens or loosens a string.',
            },
            {
              t: 'explain', title: 'Pickups make it electric',
              body: 'An electric guitar is quiet on its own. The **pickups** are magnets under the strings. They turn string vibration into a signal that travels down the cable to your amp.',
              visual: { kind: 'guitar', highlight: 'pickups' },
            },
            {
              t: 'choice', prompt: 'Where does the cable to your amp plug in?', visual: { kind: 'guitar', highlight: 'jack' },
              options: [{ label: 'The nut' }, { label: 'The output jack' }, { label: 'The selector switch' }], answer: 1,
            },
            {
              t: 'choice', prompt: 'What is the highlighted part?', visual: { kind: 'guitar', highlight: 'knobs' },
              options: [{ label: 'Tuners' }, { label: 'Frets' }, { label: 'Volume and tone knobs' }], answer: 2,
              why: 'Volume sets how loud the guitar sends. Tone rolls off the bright treble.',
            },
            {
              t: 'order', prompt: 'Put these in order, from the headstock end to the body end.',
              answer: ['Tuners', 'Nut', 'Frets', 'Pickups', 'Bridge'],
            },
            {
              t: 'choice', prompt: 'Which part do you press strings against to change the note?',
              options: [{ label: 'The bridge' }, { label: 'The frets on the neck' }, { label: 'The pickups' }], answer: 1,
            },
          ],
        },
        {
          id: 'b-strings',
          title: 'Strings and tuning',
          summary: 'Learn the six string names and tune up.',
          steps: [
            {
              t: 'explain', title: 'Six strings, six names',
              body: 'From the thickest string to the thinnest: **E A D G B E**.\n\nThe thickest is the **6th string**, the thinnest is the **1st**. Try: **E**ddie **A**te **D**ynamite, **G**ood **B**ye **E**ddie.',
              visual: { kind: 'fretboard', marks: [0, 1, 2, 3, 4, 5].map((s) => ({ s, f: 0 })), frets: [0, 4], label: 'note' },
            },
            {
              t: 'order', prompt: 'Spell the strings from thickest to thinnest.',
              answer: ['E', 'A', 'D', 'G', 'B', 'e'], extra: ['C', 'F'],
            },
            {
              t: 'fret', prompt: 'Tap the open G string.', targets: [{ s: 3, f: 0 }], frets: [0, 4],
              why: 'G is the 3rd string — the fourth one from the thick side.',
            },
            {
              t: 'choice', prompt: 'Listen. Which string is this?', sound: { midi: [40] },
              options: [{ label: 'Low E (6th)' }, { label: 'High e (1st)' }], answer: 0,
              why: 'The low E is the deepest sound on the guitar.',
            },
            {
              t: 'fret', prompt: 'Tap the open A string.', targets: [{ s: 1, f: 0 }], frets: [0, 4],
            },
            {
              t: 'explain', title: 'Why tune every time',
              body: 'Strings drift out of tune between sessions. Even perfect fingers sound wrong on an out-of-tune guitar. Tune **before every practice** — it takes 30 seconds.\n\nPluck one string, watch the needle, and turn the tuner until the needle sits in the middle.',
            },
            { t: 'tune', prompt: 'Tune all six strings. Pick a string, pluck it, and turn its tuner until it locks green.' },
          ],
        },
      ],
    },
    {
      id: 'b-hands',
      title: 'Hands on',
      lessons: [
        {
          id: 'b-hold',
          title: 'Holding and picking',
          summary: 'Posture, pick grip and your first plucked notes.',
          steps: [
            {
              t: 'explain', title: 'Sit comfortably',
              body: 'Rest the guitar on your right leg (left leg if you play left-handed). Keep the neck angled slightly up. Your fretting hand thumb sits **behind the neck**, not wrapped over the top.',
            },
            {
              t: 'explain', title: 'Holding the pick',
              body: 'Pinch the pick between the side of your index finger and the pad of your thumb. Only a few millimetres should poke out. Pick from the **wrist**, not the elbow.',
            },
            {
              t: 'explain', title: 'Finger numbers',
              body: 'Lessons name fingers by number: **1** index, **2** middle, **3** ring, **4** pinky. Your thumb stays behind the neck.',
              visual: { kind: 'hand' },
            },
            {
              t: 'choice', prompt: 'Which finger is number 3?', visual: { kind: 'hand' },
              options: [{ label: 'Index' }, { label: 'Ring' }, { label: 'Pinky' }], answer: 1,
            },
            {
              t: 'choice', prompt: 'Where should your fingertip press the string?',
              options: [{ label: 'Right on top of the metal fret' }, { label: 'Just behind the fret' }, { label: 'Halfway between two frets' }],
              answer: 1, why: 'Just behind the fret needs the least pressure and buzzes the least.',
            },
            { t: 'play-note', prompt: 'Pick the open low E string once and let it ring.', target: { s: 0, f: 0 } },
            { t: 'play-note', prompt: 'Now pick the open A string.', target: { s: 1, f: 0 } },
            {
              t: 'rhythm', prompt: 'Pick the low E on every click. Tap the pad (or press Space) as you pick.',
              bpm: 70, pattern: [0, 1, 2, 3], bars: 2, tip: 'Count out loud: 1, 2, 3, 4.',
            },
          ],
        },
        {
          id: 'b-notes',
          title: 'Your first fretted notes',
          summary: 'Frets, tab and the first six notes.',
          steps: [
            {
              t: 'explain', title: 'Each fret is one step up',
              body: 'Pressing behind a fret shortens the string and raises the note by a **half step**. Fret 1 is one half step above open, fret 3 is three half steps up, and so on.',
              visual: { kind: 'fretboard', marks: [{ s: 0, f: 0 }, { s: 0, f: 1 }, { s: 0, f: 3 }], frets: [0, 5], label: 'note' },
              sound: { midi: [40, 41, 43], seq: true },
            },
            {
              t: 'fret', prompt: 'Tap the 3rd fret on the low E string.', targets: [{ s: 0, f: 3 }], frets: [0, 5],
              why: 'Count up three frets from the nut on the thickest string.',
            },
            {
              t: 'explain', title: 'Reading tab',
              body: 'Tab is guitar shorthand. Six lines are six strings, with the **thin high e on top** and the thick low E on the bottom. Numbers tell you which fret to play. **0** means open.',
              visual: { kind: 'tab', notes: [{ s: 0, f: 0 }, { s: 0, f: 1 }, { s: 0, f: 3 }, { s: 1, f: 0 }, { s: 1, f: 2 }, { s: 1, f: 3 }] },
            },
            {
              t: 'choice', prompt: 'A 3 on the bottom line of tab means…',
              options: [{ label: '3rd fret, low E string' }, { label: '3rd fret, high e string' }, { label: 'Play 3 times' }], answer: 0,
            },
            {
              t: 'fret', prompt: 'Tap the 2nd fret on the A string.', targets: [{ s: 1, f: 2 }], frets: [0, 5],
            },
            { t: 'play-note', prompt: 'Play the 3rd fret on the low E. Use finger 3.', target: { s: 0, f: 3 }, tip: 'This note is G.' },
            {
              t: 'play-seq', prompt: 'Play these six notes in order, one at a time.',
              notes: [{ s: 0, f: 0 }, { s: 0, f: 1 }, { s: 0, f: 3 }, { s: 1, f: 0 }, { s: 1, f: 2 }, { s: 1, f: 3 }],
              tip: 'Go slowly. The next note lights up once you nail the current one.',
            },
          ],
        },
      ],
    },
    {
      id: 'b-chords',
      title: 'First chords',
      lessons: [
        {
          id: 'b-em-am',
          title: 'Em and Am',
          summary: 'Two-finger and three-finger chords.',
          steps: [
            {
              t: 'explain', title: 'Reading a chord box',
              body: 'A chord box is the neck standing upright. Vertical lines are strings (**low E on the left**), horizontal lines are frets. Dots show where fingers go, with the finger number inside. **O** means play open, **X** means don’t play that string.',
              visual: { kind: 'chord', chord: 'Em' }, sound: strum('Em'),
            },
            { t: 'play-chord', chord: 'Em', tip: 'Fingers 2 and 3 on the 2nd fret of the A and D strings. Strum all six.' },
            {
              t: 'explain', title: 'A minor',
              body: 'Am looks like Em moved over one string, plus finger 1 on the B string. **Skip the low E** — start your strum from the A string.',
              visual: { kind: 'chord', chord: 'Am' }, sound: strum('Am'),
            },
            { t: 'play-chord', chord: 'Am', tip: 'Strum from the A string down.' },
            {
              t: 'choice', prompt: 'Which one is Am?',
              options: [{ chord: 'Em' }, { chord: 'Am' }, { chord: 'C' }], answer: 1,
            },
            {
              t: 'choice', prompt: 'Listen. Em or Am?', sound: strum('Em'),
              options: [{ label: 'Em' }, { label: 'Am' }], answer: 0, why: 'Em uses all six strings and has a deeper bottom note.',
            },
            {
              t: 'rhythm', prompt: 'Strum Em down on every click for two bars.',
              bpm: 70, pattern: [0, 1, 2, 3], bars: 2, strums: ['D', 'D', 'D', 'D'],
            },
          ],
        },
        {
          id: 'b-e-a-d',
          title: 'E, A and D',
          summary: 'Three bright major chords.',
          steps: [
            {
              t: 'explain', title: 'E major',
              body: 'Take Em and add finger 1 on the 1st fret of the G string. One finger turns a sad chord into a happy one.',
              visual: { kind: 'chords', chords: ['Em', 'E'] }, sound: strum('E'),
            },
            { t: 'play-chord', chord: 'E' },
            {
              t: 'explain', title: 'A major',
              body: 'Three fingers squeezed into the 2nd fret on the D, G and B strings. Skip the low E. If it feels cramped, angle your fingers slightly.',
              visual: { kind: 'chord', chord: 'A' }, sound: strum('A'),
            },
            { t: 'play-chord', chord: 'A' },
            {
              t: 'explain', title: 'D major',
              body: 'A little triangle on the top three strings. Strum **only the top four strings**, starting at the open D.',
              visual: { kind: 'chord', chord: 'D' }, sound: strum('D'),
            },
            {
              t: 'choice', prompt: 'Which strings do you leave out when you strum D?',
              options: [{ label: 'Low E and A' }, { label: 'B and high e' }, { label: 'None' }], answer: 0,
            },
            { t: 'play-chord', chord: 'D', tip: 'Start the strum on the open D string.' },
            {
              t: 'choice', prompt: 'Listen. Which chord is this?', sound: strum('D'),
              options: [{ label: 'E' }, { label: 'A' }, { label: 'D' }], answer: 2,
            },
          ],
        },
        {
          id: 'b-g-c',
          title: 'G, C and changing chords',
          summary: 'Finish the open-chord set and move between them.',
          steps: [
            {
              t: 'explain', title: 'G major',
              body: 'Fingers 2 and 1 on the low strings, finger 3 on the 3rd fret of the high e. Strum all six — it should ring big.',
              visual: { kind: 'chord', chord: 'G' }, sound: strum('G'),
            },
            { t: 'play-chord', chord: 'G' },
            {
              t: 'explain', title: 'C major',
              body: 'A staircase: finger 3 on the A string, 2 on the D string, 1 on the B string. Skip the low E. Keep finger 1 arched so the high e rings.',
              visual: { kind: 'chord', chord: 'C' }, sound: strum('C'),
            },
            { t: 'play-chord', chord: 'C' },
            {
              t: 'explain', title: 'Changing chords',
              body: 'Look for fingers that stay put or slide along one string. From **Am to C**, fingers 1 and 2 don’t move at all — only finger 3 jumps.\n\nPractise “one-minute changes”: swap between two chords as many times as you can in a minute.',
              visual: { kind: 'chords', chords: ['Am', 'C'] },
            },
            {
              t: 'choice', prompt: 'Going from Am to C, which finger moves?',
              options: [{ label: 'Finger 1' }, { label: 'Finger 2' }, { label: 'Finger 3' }], answer: 2,
            },
            {
              t: 'choice', prompt: 'Listen. Which chord is this?', sound: strum('G'),
              options: [{ label: 'C' }, { label: 'G' }, { label: 'Am' }], answer: 1,
            },
            {
              t: 'rhythm', prompt: 'Strum G for one bar, then C for one bar. Tap on every strum.',
              bpm: 60, pattern: [0, 1, 2, 3], bars: 2, strums: ['D', 'D', 'D', 'D'], tip: 'Change on beat 1 of bar 2 — let beat 4 be a little loose.',
            },
          ],
        },
      ],
    },
    {
      id: 'b-rhythm',
      title: 'Rhythm and tone',
      lessons: [
        {
          id: 'b-strum',
          title: 'Strumming patterns',
          summary: 'Down, up, and the most useful pattern in pop and rock.',
          steps: [
            {
              t: 'explain', title: 'Counting with “and”',
              body: 'Split each beat in two: **1 & 2 & 3 & 4 &**. Downstrums land on the numbers, upstrums on the “&”. Keep your hand moving down and up all the time — just miss the strings when there is a gap.',
            },
            {
              t: 'order', prompt: 'Build one bar of eighth-note counting.',
              answer: ['1', '&', '2', '&', '3', '&', '4', '&'],
            },
            {
              t: 'rhythm', prompt: 'Down and up: tap on every number and every “&”.',
              bpm: 60, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 1,
              strums: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
            },
            {
              t: 'explain', title: 'The workhorse pattern',
              body: '**D – D U – U D U**, counted **1 – 2 & – & 4 &**. It fits thousands of songs. Beat 3 is a ghost: your hand still moves down but misses the strings.',
            },
            {
              t: 'rhythm', prompt: 'Play D – D U – U D U. Tap only when you hit the strings.',
              bpm: 66, pattern: [0, 1, 1.5, 2.5, 3, 3.5], bars: 2, strums: ['D', 'D', 'U', 'U', 'D', 'U'],
            },
            {
              t: 'choice', prompt: 'In D – D U – U D U, what happens on beat 3?',
              options: [{ label: 'A loud downstrum' }, { label: 'Your hand moves down but misses' }, { label: 'You stop moving' }], answer: 1,
            },
          ],
        },
        {
          id: 'b-tone',
          title: 'Amp basics and palm muting',
          summary: 'Dial in a tone and learn the rock chug.',
          steps: [
            {
              t: 'explain', title: 'The amp’s main knobs',
              body: '**Gain** controls distortion — low is clean, high is crunchy. **Volume** is loudness. **Bass, middle, treble** shape the tone. Start everything at the middle and adjust by ear.',
            },
            {
              t: 'choice', prompt: 'You want more distortion. Which knob goes up?',
              options: [{ label: 'Treble' }, { label: 'Gain' }, { label: 'Volume' }], answer: 1,
            },
            {
              t: 'explain', title: 'Palm muting',
              body: 'Rest the edge of your picking hand lightly on the strings right where they meet the bridge. Pick the low E — it should go from a ring to a tight “chug”. Too far forward and the note dies completely.',
              visual: { kind: 'guitar', highlight: 'bridge' },
            },
            {
              t: 'choice', prompt: 'Where does your palm rest for palm muting?',
              options: [{ label: 'Over the pickups' }, { label: 'Right at the bridge' }, { label: 'Near the 12th fret' }], answer: 1,
            },
            {
              t: 'rhythm', prompt: 'Palm-mute the low E in steady eighth notes. Downstrokes only.',
              bpm: 80, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 1, strums: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
            },
            { t: 'play-chord', chord: 'E5', prompt: 'Play an E5 — just the three lowest strings of Em.', tip: 'This is your first power chord. Mute the other strings.' },
          ],
        },
      ],
    },
  ],
  test: [
    { t: 'tune', prompt: 'Checkpoint warm-up: make sure you are in tune before you begin.' },
    { ref: 'b-meet', t: 'choice', prompt: 'What is the highlighted part?', visual: { kind: 'guitar', highlight: 'bridge' }, options: [{ label: 'Nut' }, { label: 'Bridge' }, { label: 'Pickups' }], answer: 1 },
    { ref: 'b-meet', t: 'order', prompt: 'Spell the strings from thickest to thinnest.', answer: ['E', 'A', 'D', 'G', 'B', 'e'] },
    { ref: 'b-hands', t: 'fret', prompt: 'Tap the 3rd fret on the A string.', targets: [{ s: 1, f: 3 }], frets: [0, 5] },
    { ref: 'b-hands', t: 'choice', prompt: 'In tab, the top line is…', options: [{ label: 'The low E string' }, { label: 'The high e string' }], answer: 1 },
    { ref: 'b-chords', t: 'choice', prompt: 'Which one is D?', options: [{ chord: 'A' }, { chord: 'D' }, { chord: 'G' }], answer: 1 },
    { ref: 'b-chords', t: 'play-chord', chord: 'Em' },
    { ref: 'b-chords', t: 'play-chord', chord: 'C' },
    { ref: 'b-chords', t: 'play-chord', chord: 'G' },
    { ref: 'b-chords', t: 'choice', prompt: 'Listen. Which chord is this?', sound: strum('Am'), options: [{ label: 'Am' }, { label: 'E' }, { label: 'D' }], answer: 0 },
    { ref: 'b-rhythm', t: 'rhythm', prompt: 'Play D – D U – U D U for two bars.', bpm: 66, pattern: [0, 1, 1.5, 2.5, 3, 3.5], bars: 2, strums: ['D', 'D', 'U', 'U', 'D', 'U'] },
    { ref: 'b-rhythm', t: 'choice', prompt: 'Which knob adds distortion?', options: [{ label: 'Gain' }, { label: 'Bass' }, { label: 'Tone' }], answer: 0 },
  ],
};
