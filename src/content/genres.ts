// Genre tracks: short courses that sit beside the main path.
// All riffs, licks and progressions are original exercises written in each style.
import type { Lesson, Paint } from './types';
import { A_BLUES, B_MINOR_PENT, CHORDS, E_PHRYGIAN_DOM, chordMidi, fretMidi, type Pos } from './theory';

export type Level = 'Basics' | 'Intermediate' | 'Advanced';
export interface GenreLesson extends Lesson { level: Level }
export interface Genre {
  id: string;
  title: string;
  tagline: string;
  /** Who and what the style draws on — for the hub card. */
  heroes: string;
  paint: Paint;
  lessons: GenreLesson[];
}

const strum = (c: string) => ({ midi: chordMidi(CHORDS[c]), chord: true });
const seq = (ps: Pos[]) => ({ midi: ps.map((p) => fretMidi(p.s, p.f)), seq: true });
const SWING = [0, 2 / 3, 1, 1 + 2 / 3, 2, 2 + 2 / 3, 3, 3 + 2 / 3];

// ---------------------------------------------------------------------------
export const blues: Genre = {
  id: 'blues',
  title: 'Blues',
  tagline: 'Twelve bars, three chords, endless feeling.',
  heroes: 'The Delta and Chicago tradition behind almost all rock guitar.',
  paint: 'blue',
  lessons: [
    {
      id: 'g-blues-12bar', level: 'Basics', title: 'The 12-bar blues', summary: 'The three-chord form every jam starts with.',
      steps: [
        {
          t: 'explain', title: 'Three chords, twelve bars',
          body: 'A blues in A uses **A7**, **D7** and **E7** — the I, IV and V chords of the key. They are “dominant 7th” chords: a major chord plus one extra note that gives the bluesy, unresolved twang.',
          visual: { kind: 'chords', chords: ['A7', 'D7', 'E7'] }, sound: strum('A7'),
        },
        { t: 'play-chord', chord: 'A7', tip: 'Two fingers on the 2nd fret of the D and B strings. Skip the low E.' },
        { t: 'play-chord', chord: 'D7', tip: 'Strum only the top four strings.' },
        { t: 'play-chord', chord: 'E7' },
        {
          t: 'explain', title: 'The form',
          body: 'Twelve bars split into three lines of four:\n\n**A7 A7 A7 A7**\n\n**D7 D7 A7 A7**\n\n**E7 D7 A7 E7**\n\nThe last bar lands on E7 to pull you back to the top. Count four beats in every bar.',
        },
        {
          t: 'order', prompt: 'Build the last line of the 12-bar blues in A.',
          answer: ['E7', 'D7', 'A7', 'E7'], extra: ['B7'],
        },
        {
          t: 'choice', prompt: 'In the key of A, which chord is the IV?',
          options: [{ label: 'D7' }, { label: 'E7' }, { label: 'B7' }], answer: 0, why: 'Count up from A: A(I) B(II) C#(III) D(IV) E(V).',
        },
        {
          t: 'rhythm', prompt: 'Strum A7 on every beat for two bars — one strum per click.',
          bpm: 72, pattern: [0, 1, 2, 3], bars: 2, strums: ['D', 'D', 'D', 'D'],
        },
      ],
    },
    {
      id: 'g-blues-shuffle', level: 'Basics', title: 'The shuffle', summary: 'Long–short swing and the boogie riff.',
      steps: [
        {
          t: 'explain', title: 'Swing the eighths',
          body: 'Blues rarely plays straight eighth notes. Split each beat into three and play on the **first and third** parts: **long-short, long-short**. Say “**hump**-ty, **dump**-ty” to feel it.',
        },
        {
          t: 'rhythm', prompt: 'Tap the shuffle: long-short on every beat.', bpm: 76, pattern: SWING, bars: 1,
          strums: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'], tip: 'The “a” lands late — just before the next click.',
        },
        {
          t: 'explain', title: 'The boogie riff',
          body: 'Play the open **A** string together with the **2nd fret of the D string**, then stretch finger 3 to the **4th fret**, and back. That rocking “5 to 6” move under a shuffle is the engine of a thousand blues songs.',
          visual: { kind: 'tab', notes: [{ s: 1, f: 0 }, { s: 2, f: 2 }, { s: 1, f: 0 }, { s: 2, f: 4 }, { s: 1, f: 0 }, { s: 2, f: 2 }] },
          sound: { midi: [45, 52, 45, 54, 45, 52], seq: true },
        },
        {
          t: 'play-seq', prompt: 'Play the moving notes of the boogie on the D string: 2, 4, 2.',
          notes: [{ s: 2, f: 2 }, { s: 2, f: 4 }, { s: 2, f: 2 }], tip: 'Keep finger 1 down on fret 2 and just reach with finger 3.',
        },
        {
          t: 'rhythm', prompt: 'Boogie with a shuffle for two bars. Tap every pick.', bpm: 76, pattern: SWING, bars: 2,
        },
        {
          t: 'choice', prompt: 'In a shuffle, the second note of each beat is…',
          options: [{ label: 'Exactly halfway' }, { label: 'Late — about two-thirds through the beat' }, { label: 'Early' }], answer: 1,
        },
      ],
    },
    {
      id: 'g-blues-scale', level: 'Intermediate', title: 'The blues scale', summary: 'Minor pentatonic plus the “blue note”.',
      steps: [
        {
          t: 'explain', title: 'Add one note',
          body: 'Take A minor pentatonic and add **E♭** — the flat 5th. It sits between D and E and sounds deliberately “wrong”, so slide through it rather than landing on it. Blue dots are the root, A.',
          visual: { kind: 'fretboard', marks: A_BLUES, frets: [3, 10], label: 'note', roots: [9] },
          sound: seq(A_BLUES.slice(0, 7)),
        },
        { t: 'order', prompt: 'Spell the A blues scale.', answer: ['A', 'C', 'D', 'E♭', 'E', 'G'], extra: ['B', 'F'] },
        {
          t: 'fret', prompt: 'Tap a blue note (E♭) in the box.', targets: [{ s: 1, f: 6 }, { s: 3, f: 8 }], frets: [3, 10],
          marks: A_BLUES, why: 'E♭ is on the A string 6th fret and the G string 8th fret.',
        },
        {
          t: 'play-seq', prompt: 'Walk up through the blue note on the A string: 5, 6, 7.',
          notes: [{ s: 1, f: 5 }, { s: 1, f: 6 }, { s: 1, f: 7 }],
        },
        {
          t: 'choice', prompt: 'What does the blues scale add to minor pentatonic?',
          options: [{ label: 'A flat 5th' }, { label: 'A major 3rd' }, { label: 'A flat 2nd' }], answer: 0,
        },
      ],
    },
    {
      id: 'g-blues-licks', level: 'Intermediate', title: 'Licks and the turnaround', summary: 'Talk back to the band.',
      steps: [
        {
          t: 'explain', title: 'Call and response',
          body: 'Blues soloing is a conversation. Play a short **call** for two beats, leave two beats of space, then **answer** it. Space is part of the lick.',
        },
        {
          t: 'explain', title: 'Lick: “Back Porch”',
          body: 'An original four-note lick in A: B string 5th, G string 7th, pull off to the 5th, land on the D string 7th — the root.',
          visual: { kind: 'tab', notes: [{ s: 4, f: 5 }, { s: 3, f: 7 }, { s: 3, f: 5, tech: 'p' }, { s: 2, f: 7 }] },
          sound: seq([{ s: 4, f: 5 }, { s: 3, f: 7 }, { s: 3, f: 5 }, { s: 2, f: 7 }]),
        },
        {
          t: 'play-seq', prompt: 'Play “Back Porch”.',
          notes: [{ s: 4, f: 5 }, { s: 3, f: 7 }, { s: 3, f: 5 }, { s: 2, f: 7 }],
          visual: { kind: 'fretboard', marks: A_BLUES, frets: [3, 10], label: 'none', roots: [9] },
        },
        {
          t: 'rhythm', prompt: 'Call and response: play on beats 1 and 2, rest on 3 and 4.', bpm: 80, pattern: [0, 0.5, 1], bars: 2,
        },
        {
          t: 'explain', title: 'The turnaround',
          body: 'Bars 11 and 12 are the **turnaround**: a little move that ends on the V chord (E7) and throws everyone back to bar 1. A classic one walks down the G string — frets 5, 4, 3, 2 — over the open A string, then hits E7.',
        },
        {
          t: 'choice', prompt: 'A turnaround in A usually ends on which chord?',
          options: [{ label: 'A7' }, { label: 'D7' }, { label: 'E7' }], answer: 2,
        },
      ],
    },
    {
      id: 'g-blues-bends', level: 'Advanced', title: 'Bends, curls and vibrato', summary: 'Make the guitar cry.',
      steps: [
        {
          t: 'explain', title: 'The money bend',
          body: 'In the A blues box, bend the **G string 7th fret (D)** up a whole step to **E**. Hold it, then add slow vibrato at the top. Check the pitch first by playing the 9th fret.',
          visual: { kind: 'tab', notes: [{ s: 3, f: 9 }, { s: 3, f: 7, tech: 'b9' }] },
        },
        { t: 'play-note', prompt: 'Bend the G string 7th fret up a whole step.', target: { s: 3, f: 7 }, bendTo: fretMidi(3, 9) },
        {
          t: 'explain', title: 'The curl',
          body: 'A **curl** is a tiny bend — a quarter step — on the minor 3rd (C, on the 8th fret of the high e). It sits between minor and major, the most bluesy sound there is. Nudge it, don’t push it.',
        },
        {
          t: 'choice', prompt: 'A blues “curl” on the minor 3rd bends it by about…',
          options: [{ label: 'A quarter step' }, { label: 'A whole step' }, { label: 'An octave' }], answer: 0,
        },
        {
          t: 'rhythm', prompt: 'Even vibrato on the bent note: push on every tap.', bpm: 80, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 1,
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
export const floyd: Genre = {
  id: 'floyd',
  title: 'Atmospheric rock',
  tagline: 'Slow, singing solos and huge, spacious chords.',
  heroes: 'In the spirit of Pink Floyd and David Gilmour: fewer notes, more feeling.',
  paint: 'violet',
  lessons: [
    {
      id: 'g-floyd-space', level: 'Basics', title: 'Chords that breathe', summary: 'Let open chords ring and fill the room.',
      steps: [
        {
          t: 'explain', title: 'Less strumming, more ringing',
          body: 'Atmospheric rock lives on **space**. Strum once, let the chord ring for the whole bar, and listen to it fade. Chords with open strings — **Em, Cadd9, G, Dsus2** — shimmer because the open strings keep sounding.',
          visual: { kind: 'chords', chords: ['Em', 'Cadd9', 'G', 'Dsus2'] }, sound: strum('Cadd9'),
        },
        { t: 'play-chord', chord: 'Cadd9', tip: 'Like C, but finger 3 moves to the B string 3rd fret. Fingers 3 and 4 can stay put when you go to G.' },
        { t: 'play-chord', chord: 'Dsus2', tip: 'Top four strings only. Leave the high e open.' },
        {
          t: 'choice', prompt: 'Listen. Which chord is this?', sound: strum('Dsus2'),
          options: [{ label: 'Em' }, { label: 'Dsus2' }, { label: 'Cadd9' }], answer: 1,
        },
        {
          t: 'rhythm', prompt: 'One strum per bar: Em, Cadd9, G, Dsus2. Let each ring.', bpm: 60, pattern: [0], bars: 4,
          tip: 'Change chords during beat 4 while the old chord fades.',
        },
      ],
    },
    {
      id: 'g-floyd-drive', level: 'Basics', title: 'Driving rock rhythm', summary: 'Power chords, palm mutes and accents.',
      steps: [
        {
          t: 'explain', title: 'Mute, then open up',
          body: 'Rock rhythm contrasts **tight palm-muted chugs** with **open, ringing accents**. Chug E5 for most of the bar, then lift your palm and hit G5 and A5 wide open.',
          visual: { kind: 'chords', chords: ['E5', 'G5', 'A5'] },
        },
        { t: 'play-chord', chord: 'E5' },
        { t: 'play-chord', chord: 'G5' },
        {
          t: 'rhythm', prompt: 'Six muted chugs, then two open accents.', bpm: 100,
          pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 2, strums: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
        },
        {
          t: 'choice', prompt: 'To make an accent sound bigger after palm muting you…',
          options: [{ label: 'Lift your palm off the strings' }, { label: 'Press harder with the palm' }, { label: 'Turn the volume knob down' }], answer: 0,
        },
      ],
    },
    {
      id: 'g-floyd-bends', level: 'Intermediate', title: 'Singing bends', summary: 'Slow bends that land exactly in tune.',
      steps: [
        {
          t: 'explain', title: 'Bend like a voice',
          body: 'The slow-solo style bends **slowly** up to the target, holds it, then adds a wide, lazy vibrato. In **B minor**, bend the **G string 9th fret (E)** up a whole step to **F#**.',
          visual: { kind: 'tab', notes: [{ s: 3, f: 11 }, { s: 3, f: 9, tech: 'b11' }] },
          sound: { midi: [66, 64, 66], seq: true },
        },
        { t: 'play-note', prompt: 'Play the target first: G string 11th fret (F#).', target: { s: 3, f: 11 } },
        {
          t: 'play-note', prompt: 'Now bend the G string 9th fret up to that F#. Take your time.',
          target: { s: 3, f: 9 }, bendTo: fretMidi(3, 11), tip: 'Three fingers on the string, push from the wrist.',
        },
        {
          t: 'explain', title: 'Pre-bend and release',
          body: 'Bend the string **before** you pick it, then pick and slowly release down. It sounds like the note is sighing. Great at the end of a phrase.',
        },
        {
          t: 'play-note', prompt: 'Bend the B string 10th fret (A) up a whole step to B.', target: { s: 4, f: 10 }, bendTo: fretMidi(4, 12),
        },
        {
          t: 'choice', prompt: 'Before bending to a note, the best habit is to…',
          options: [{ label: 'Play the target fret to hear the pitch' }, { label: 'Bend as far as you can' }, { label: 'Turn the gain up' }], answer: 0,
        },
      ],
    },
    {
      id: 'g-floyd-scale', level: 'Intermediate', title: 'B minor pentatonic, with colour', summary: 'The slow-solo scale and its two magic extra notes.',
      steps: [
        {
          t: 'explain', title: 'The box at the 7th fret',
          body: 'B minor pentatonic — **B D E F# A** — at the 7th fret is a classic slow-solo position: big bends feel natural here. Blue dots are the root, B.',
          visual: { kind: 'fretboard', marks: B_MINOR_PENT, frets: [5, 12], label: 'note', roots: [11] },
          sound: seq(B_MINOR_PENT.slice(0, 6)),
        },
        { t: 'order', prompt: 'Spell B minor pentatonic.', answer: ['B', 'D', 'E', 'F#', 'A'], extra: ['C', 'G'] },
        {
          t: 'play-seq', prompt: 'Play the bottom half of the box going up.', notes: B_MINOR_PENT.slice(0, 6),
          visual: { kind: 'fretboard', marks: B_MINOR_PENT, frets: [5, 12], label: 'none', roots: [11] },
        },
        {
          t: 'explain', title: 'Add C# and G#',
          body: 'Slipping in **C#** (the 9th) and **G#** (the 6th) turns plain pentatonic into the dreamy Dorian sound that floats over minor chords. Use them as passing notes between box notes.',
        },
        {
          t: 'choice', prompt: 'Which extra note gives a minor solo its dreamy Dorian colour?',
          options: [{ label: 'The major 6th' }, { label: 'The flat 5th' }, { label: 'The major 3rd' }], answer: 0,
        },
      ],
    },
    {
      id: 'g-floyd-delay', level: 'Advanced', title: 'Delay, sustain and space', summary: 'Time your echoes to the song.',
      steps: [
        {
          t: 'explain', title: 'Delay in time',
          body: 'Set delay to the song’s tempo so echoes fall on the beat. **Quarter-note delay (ms) = 60000 ÷ BPM**. A **dotted-eighth** delay is three-quarters of that, and creates a rippling, rolling pattern.',
        },
        {
          t: 'choice', prompt: 'At 120 bpm, what is a quarter-note delay?',
          options: [{ label: '250 ms' }, { label: '500 ms' }, { label: '1000 ms' }], answer: 1, why: '60000 ÷ 120 = 500 ms.',
        },
        {
          t: 'choice', prompt: 'At 120 bpm, what is a dotted-eighth delay?',
          options: [{ label: '375 ms' }, { label: '333 ms' }, { label: '750 ms' }], answer: 0, why: '500 ms × 0.75 = 375 ms.',
        },
        {
          t: 'explain', title: 'Sustain without mud',
          body: 'For long, singing notes: a little **compression** before the drive, **moderate gain** (not maximum), the **neck pickup**, and delay mix around **25–35%** with 3–4 repeats. Then leave gaps so the echoes have somewhere to go.',
        },
        {
          t: 'rhythm', prompt: 'Phrase with space: notes on 1 and the “&” of 2, then let the delay answer.', bpm: 70, pattern: [0, 1.5], bars: 2,
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
export const bollywood: Genre = {
  id: 'bollywood',
  title: 'Bollywood',
  tagline: 'Film-song strumming, filmi melodies, meend and gamak.',
  heroes: 'From campfire film songs to soaring electric hooks.',
  paint: 'saffron',
  lessons: [
    {
      id: 'g-bolly-strum', level: 'Basics', title: 'The film-song strum', summary: 'Open chords and the strum behind countless songs.',
      steps: [
        {
          t: 'explain', title: 'Four chords take you far',
          body: 'A huge number of Hindi film songs can be strummed with **Am, C, G** and **Fmaj7** (an easy, sweet-sounding F). Fmaj7 needs only three fingers.',
          visual: { kind: 'chords', chords: ['Am', 'C', 'G', 'Fmaj7'] }, sound: strum('Fmaj7'),
        },
        { t: 'play-chord', chord: 'Fmaj7', tip: 'Fingers 3, 2, 1 walk down the D, G and B strings. Leave the high e open.' },
        { t: 'play-chord', chord: 'Am' },
        {
          t: 'explain', title: 'The strum',
          body: 'Use **D – D U – U D U**. Hit the first downstroke a bit harder — that accent gives the bounce you hear in so many songs.',
        },
        {
          t: 'rhythm', prompt: 'D – D U – U D U on Am, two bars.', bpm: 80, pattern: [0, 1, 1.5, 2.5, 3, 3.5], bars: 2,
          strums: ['D', 'D', 'U', 'U', 'D', 'U'],
        },
        {
          t: 'choice', prompt: 'Listen. Which chord is this?', sound: strum('Am'),
          options: [{ label: 'Fmaj7' }, { label: 'Am' }, { label: 'G' }], answer: 1,
        },
      ],
    },
    {
      id: 'g-bolly-prog', level: 'Basics', title: 'Progressions you hear everywhere', summary: 'Romantic and dramatic chord loops.',
      steps: [
        {
          t: 'explain', title: 'Two workhorse loops',
          body: '**Romantic:** C – G – Am – Fmaj7. Warm and hopeful.\n\n**Dramatic:** Am – G – Fmaj7 – E. The bass walks down and the E major at the end builds tension — very filmi.',
          visual: { kind: 'chords', chords: ['Am', 'G', 'Fmaj7', 'E'] },
        },
        { t: 'order', prompt: 'Build the dramatic descending loop.', answer: ['Am', 'G', 'Fmaj7', 'E'], extra: ['D'] },
        { t: 'play-chord', chord: 'E', tip: 'The E major at the end of the dramatic loop is what gives it the pull back to Am.' },
        {
          t: 'choice', prompt: 'Listen. Major or minor?', sound: strum('E'),
          options: [{ label: 'Major (E)' }, { label: 'Minor (Am)' }], answer: 0,
        },
        {
          t: 'explain', title: 'Use a capo for the singer',
          body: 'Songs are often in keys that need barre chords. Clip a **capo** on, keep the same easy shapes, and the song moves up to fit your voice. Capo on 2 turns Am – G – Fmaj7 – E into Bm – A – Gmaj7 – F#.',
        },
        {
          t: 'choice', prompt: 'With a capo on fret 2, the Am shape sounds as…',
          options: [{ label: 'Am' }, { label: 'Bm' }, { label: 'Cm' }], answer: 1,
        },
      ],
    },
    {
      id: 'g-bolly-dadra', level: 'Intermediate', title: 'Six-beat dadra and eight-beat keherwa', summary: 'The two rhythms under most film songs.',
      steps: [
        {
          t: 'explain', title: 'Dadra: six beats',
          body: 'Many romantic and folk-flavoured songs sit on **dadra** — six beats split **3 + 3**: *dha dhi na | dha ti na*. On guitar, accent beats 1 and 4.',
        },
        {
          t: 'rhythm', prompt: 'Strum every beat of dadra. Accent 1 and 4.', bpm: 120, beatsPerBar: 6,
          pattern: [0, 1, 2, 3, 4, 5], bars: 2, strums: ['D', 'D', 'D', 'D', 'D', 'D'], accents: [0, 3],
        },
        {
          t: 'rhythm', prompt: 'Dadra groove: D – D D – U (beats 1, 3, 4, 6).', bpm: 120, beatsPerBar: 6,
          pattern: [0, 2, 3, 5], bars: 2, strums: ['D', 'D', 'D', 'U'], accents: [0, 2],
        },
        {
          t: 'explain', title: 'Keherwa: eight beats',
          body: '**Keherwa** is eight beats, **4 + 4** — the beat of most upbeat film songs. It lines up with two bars of the D – D U – U D U strum you already know.',
        },
        {
          t: 'choice', prompt: 'How many beats in one cycle of dadra?',
          options: [{ label: 'Six' }, { label: 'Eight' }, { label: 'Sixteen' }], answer: 0,
        },
      ],
    },
    {
      id: 'g-bolly-scale', level: 'Intermediate', title: 'Filmi melodies', summary: 'The flat-2nd scale behind dramatic hooks.',
      steps: [
        {
          t: 'explain', title: 'Phrygian dominant',
          body: 'Play E major but **lower the 2nd and the 6th**: **E F G# A B C D**. The tight F-to-E half step and the bright G# give that dramatic, Indian and Middle-Eastern colour — close to the feel of raag Bhairav.',
          visual: { kind: 'fretboard', marks: E_PHRYGIAN_DOM, frets: [0, 5], label: 'note', roots: [4] },
          sound: seq(E_PHRYGIAN_DOM.slice(0, 8)),
        },
        { t: 'order', prompt: 'Spell E Phrygian dominant.', answer: ['E', 'F', 'G#', 'A', 'B', 'C', 'D'], extra: ['F#', 'G'] },
        {
          t: 'fret', prompt: 'Tap the G# on the low E string.', targets: [{ s: 0, f: 4 }], frets: [0, 5],
          why: 'Low E string, 4th fret. That raised 3rd is what makes the scale sound major and exotic at once.',
        },
        {
          t: 'play-seq', prompt: 'Play the first six notes: E F G# A B C.', notes: E_PHRYGIAN_DOM.slice(0, 6),
          tip: 'Linger on F before resolving to E — that is the tension.',
        },
        {
          t: 'choice', prompt: 'Which note creates the scale’s signature tension against E?',
          options: [{ label: 'F (flat 2nd)' }, { label: 'A (4th)' }, { label: 'B (5th)' }], answer: 0,
        },
      ],
    },
    {
      id: 'g-bolly-ornament', level: 'Advanced', title: 'Meend and gamak', summary: 'Indian ornaments on the electric guitar.',
      steps: [
        {
          t: 'explain', title: 'Meend: the glide',
          body: '**Meend** is a smooth glide from one note to another, like a singer or sarangi. On guitar, use a slow **slide** or a slow **bend**. Never jump — the journey between notes is the music.',
        },
        {
          t: 'play-seq', prompt: 'Meend by slide: B string fret 1 → 3 → 5 in one smooth motion.',
          notes: [{ s: 4, f: 1 }, { s: 4, f: 3 }, { s: 4, f: 5 }], tip: 'Keep the pressure on the string as you slide so it keeps sounding.',
        },
        {
          t: 'play-note', prompt: 'Meend by bend: bend the B string 1st fret (C) slowly up to D.',
          target: { s: 4, f: 1 }, bendTo: fretMidi(4, 3),
        },
        {
          t: 'explain', title: 'Gamak: the shake',
          body: '**Gamak** is a fast, heavy oscillation between two notes. Hammer on and pull off between the B string 1st and 3rd frets, fast and even, or use a wide fast vibrato.',
        },
        {
          t: 'rhythm', prompt: 'Gamak trill: hammer-pull in even eighths, tap each note.', bpm: 90, pattern: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bars: 1,
        },
        {
          t: 'choice', prompt: 'For a smooth, sarangi-like lead tone, choose…',
          options: [{ label: 'Neck pickup, light drive, some reverb' }, { label: 'Bridge pickup, max gain' }, { label: 'No amp' }], answer: 0,
        },
      ],
    },
  ],
};

export const GENRES: Genre[] = [blues, floyd, bollywood];
export interface GenreRef { genre: Genre; lesson: GenreLesson; index: number }
export const findGenreLesson = (id: string): GenreRef | undefined => {
  for (const genre of GENRES) {
    const index = genre.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { genre, lesson: genre.lessons[index], index };
  }
};
export const findGenre = (id: string) => GENRES.find((g) => g.id === id);
