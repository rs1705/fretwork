// Gear guide, amp presets and the "find your style" recommender.

export interface GearItem {
  id: string;
  name: string;
  /** One line: what it is. */
  what: string;
  /** What you use it for. */
  uses: string[];
  /** Beginner-friendly advice. */
  tip: string;
  /** What to buy first. */
  pick?: string;
}
export interface GearSection { id: string; title: string; intro: string; items: GearItem[] }

export const GEAR: GearSection[] = [
  {
    id: 'essentials', title: 'Essentials', intro: 'What you need before your first lesson.',
    items: [
      {
        id: 'tuner', name: 'Tuner',
        what: 'Shows whether each string is too low (flat) or too high (sharp).',
        uses: ['Tune before every practice — strings drift daily', 'Check tuning after big bends or temperature changes', 'Tune to alternate tunings like Drop D'],
        tip: 'Pluck once and let the note ring. Always tune up to the note; if you overshoot, drop below and come back up so the string holds.',
        pick: 'Fretwork’s built-in tuner is enough at home. A clip-on headstock tuner is the best cheap add-on for jams; a pedal tuner if you play live.',
      },
      {
        id: 'strings', name: 'Strings',
        what: 'Steel strings, sized by gauge — the thickness of the high e in thousandths of an inch.',
        uses: ['9–42 (“nines”): easiest to press and bend — best for beginners', '10–46 (“tens”): fuller tone, the most common gauge', '11–49 and up: fat blues tone, lower tunings, harder bends'],
        tip: 'Change them every 1–3 months, or sooner when they feel gritty, look dull, or won’t stay in tune. Change one at a time to keep the neck tension even.',
        pick: 'Nickel-plated 9–42 or 10–46 electric strings.',
      },
      {
        id: 'picks', name: 'Picks',
        what: 'The plastic “plectrum” you strike the strings with. Thickness changes the feel and tone.',
        uses: ['Thin (0.45–0.6 mm): bright, easy strumming', 'Medium (0.7–0.8 mm): all-rounder', 'Heavy (1 mm+): precise lead playing and fast picking'],
        tip: 'Buy a mixed pack and try them for a week each. Most lead players end up on medium–heavy.',
      },
      {
        id: 'cable', name: 'Instrument cable',
        what: 'A shielded ¼-inch (6.35 mm) cable from guitar to amp.',
        uses: ['Connect guitar → pedals → amp', 'Short patch cables link pedals together'],
        tip: 'Never use a speaker cable as an instrument cable — it isn’t shielded and hums. Turn the amp volume down before plugging in or out.',
        pick: 'A 3 m (10 ft) cable with sturdy metal plugs.',
      },
      {
        id: 'strap', name: 'Strap',
        what: 'Holds the guitar at the same height whether you sit or stand.',
        uses: ['Practice standing so stage posture feels natural', 'Keeps the neck angle steady'],
        tip: 'Set it so the guitar sits at the same height standing as it does on your leg sitting down. Strap locks stop it slipping off the buttons.',
      },
    ],
  },
  {
    id: 'tone', title: 'Tone: pickups, amps and pedals', intro: 'How the sound is made, and how to shape it.',
    items: [
      {
        id: 'single', name: 'Single-coil pickups',
        what: 'One coil of wire wrapped around magnets. Bright, clear and glassy.',
        uses: ['Sparkling cleans for Bollywood and pop', 'Glassy, singing leads in the Floyd style', 'Funky, “quacky” in-between positions'],
        tip: 'Single coils can pick up a hum from lights and screens. Turn or move a little and the hum changes — that’s normal, not broken.',
      },
      {
        id: 'humbucker', name: 'Humbuckers (twin coils)',
        what: 'Two coils wired in opposite directions so the hum cancels out — they “buck the hum”.',
        uses: ['Thick, warm tone for blues-rock and classic rock', 'High gain without noise for hard rock and metal', 'Smooth jazz tone on the neck pickup'],
        tip: 'Many guitars can “coil split” a humbucker with a push-pull knob, turning it into a single coil for brighter cleans.',
      },
      {
        id: 'selector', name: 'Pickup selector',
        what: 'The switch that chooses which pickups are on.',
        uses: ['Bridge pickup: bright and biting — rhythm and aggressive leads', 'Neck pickup: warm and round — smooth leads and cleans', 'Middle/in-between: thinner, funky and chimey'],
        tip: 'Rule of thumb: bridge for rhythm, neck for solos. Then break the rule and listen.',
      },
      {
        id: 'amp', name: 'Amplifier',
        what: 'Makes the guitar’s small signal loud and gives it its character.',
        uses: ['Modelling amps: many amp sounds and effects in one box — ideal first amp', 'Tube (valve) amps: warm, dynamic, loud; best for gigs', 'Headphone amps: silent practice at night'],
        tip: 'For home use, 10–30 watts is plenty. Watts are about loudness, not quality.',
        pick: 'A 20-watt modelling amp with a headphone output.',
      },
      {
        id: 'amp-knobs', name: 'Amp controls',
        what: 'Gain, volume and EQ — what each knob actually does.',
        uses: ['Gain: how hard the amp is pushed → clean to distorted', 'Master/volume: how loud, after the gain', 'Bass / Middle / Treble: low thump, body and cut, brightness', 'Presence: extra top-end sparkle', 'Reverb: room and space'],
        tip: 'Start every knob at 5. Change one at a time. Less gain than you think — distortion hides mistakes but also hides your feel.',
      },
      {
        id: 'pedals', name: 'Effects pedals',
        what: 'Stompboxes that colour your sound before it reaches the amp.',
        uses: ['Overdrive: warm push, great for blues', 'Distortion and fuzz: heavier rock tones', 'Compressor: evens out volume and adds sustain', 'Chorus: shimmery, wide cleans', 'Delay: echoes — essential for atmospheric rock', 'Reverb: room, hall or spring ambience', 'Wah: vocal “wah” sweeps with your foot', 'Looper: record a part and solo over it'],
        tip: 'Usual order: tuner → wah → compressor → overdrive/distortion → chorus → delay → reverb. Many modelling amps have all of these built in.',
      },
    ],
  },
  {
    id: 'extras', title: 'Handy extras', intro: 'Small things that make practice easier.',
    items: [
      {
        id: 'capo', name: 'Capo',
        what: 'A clamp across all strings that raises the pitch while you keep the same chord shapes.',
        uses: ['Fit a song to your (or a singer’s) voice', 'Play songs in “hard” keys with easy open shapes', 'Very common in Bollywood and acoustic pop'],
        tip: 'Place it just behind the fret, straight across. Every fret = one half step higher.',
      },
      {
        id: 'slide', name: 'Slide',
        what: 'A glass or metal tube worn on a finger, glided along the strings.',
        uses: ['Crying blues slide licks', 'Ambient, lap-steel style swells in atmospheric rock', 'Meend-style glides'],
        tip: 'Hover the slide directly over the fret wire, don’t press down to the wood. Mute behind it with a trailing finger.',
      },
      {
        id: 'metronome', name: 'Metronome',
        what: 'A steady click that keeps your timing honest.',
        uses: ['Learn tricky changes slowly, then speed up 5 bpm at a time', 'Lock in strumming patterns'],
        tip: 'If you can’t play it perfectly three times in a row, slow it down. Fretwork has one in Tools.',
      },
      {
        id: 'care', name: 'Cleaning and setup',
        what: 'A cloth, a little fretboard conditioner, and an occasional professional setup.',
        uses: ['Wipe strings after playing — they last much longer', 'A setup lowers the strings (action) so they are easier to press', 'Fix intonation so chords sound in tune up the neck'],
        tip: 'If your guitar is hard to play or chords sound out of tune high up, a setup at a local shop is the best money you’ll spend.',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
export interface AmpPreset {
  id: string;
  name: string;
  forWhat: string;
  knobs: { gain: number; bass: number; mid: number; treble: number; reverb: number; volume: number };
  pickup: string;
  fx: string[];
  note: string;
}

export const AMP_PRESETS: AmpPreset[] = [
  {
    id: 'starter', name: 'Clean starting point', forWhat: 'Learning and everyday practice',
    knobs: { gain: 2, bass: 5, mid: 5, treble: 5, reverb: 2, volume: 3 },
    pickup: 'Neck', fx: ['None needed'],
    note: 'Low gain so you hear exactly what your hands do. Raise the master slowly to a comfortable level.',
  },
  {
    id: 'film-clean', name: 'Film-song clean', forWhat: 'Bollywood strumming and sweet melodies',
    knobs: { gain: 2, bass: 5, mid: 5, treble: 6, reverb: 4, volume: 5 },
    pickup: 'Neck, or neck + middle', fx: ['Light chorus', 'Hall reverb'],
    note: 'Keep gain low so every string in the chord rings clearly.',
  },
  {
    id: 'blues-crunch', name: 'Blues crunch', forWhat: 'Shuffles, bends and licks',
    knobs: { gain: 5, bass: 5, mid: 7, treble: 6, reverb: 3, volume: 6 },
    pickup: 'Neck for warmth, bridge for bite', fx: ['Low-gain overdrive as a boost', 'Spring reverb'],
    note: 'Gain just past clean so it breaks up when you dig in and cleans up when you play soft.',
  },
  {
    id: 'floyd-lead', name: 'Atmospheric lead', forWhat: 'Slow, singing solos',
    knobs: { gain: 6, bass: 5, mid: 6, treble: 5, reverb: 5, volume: 6 },
    pickup: 'Neck', fx: ['Compressor', 'Fuzz or overdrive', 'Delay ~480 ms, 3–4 repeats, 30% mix', 'Plate reverb'],
    note: 'Sustain comes from compression and delay, not maximum gain.',
  },
  {
    id: 'rock-rhythm', name: 'Rock rhythm', forWhat: 'Power chords and palm mutes',
    knobs: { gain: 7, bass: 6, mid: 5, treble: 7, reverb: 1, volume: 6 },
    pickup: 'Bridge', fx: ['Distortion (or the amp’s drive channel)'],
    note: 'Little or no reverb keeps chugs tight and punchy.',
  },
  {
    id: 'metal', name: 'High gain', forWhat: 'Hard rock and metal riffs',
    knobs: { gain: 9, bass: 7, mid: 3, treble: 7, reverb: 1, volume: 6 },
    pickup: 'Bridge humbucker', fx: ['Noise gate', 'Overdrive in front as a tightener'],
    note: 'Scooped mids sound huge alone but vanish in a band — nudge the middle up when you jam.',
  },
];

// ---------------------------------------------------------------------------
// Style finder
export type GenreTag = 'blues' | 'floyd' | 'bollywood' | 'metal' | 'pop' | 'jazz';
export type Place = 'headphones' | 'friends' | 'singalong' | 'stage';
export type Sound = 'bright' | 'warm' | 'both';
export interface StyleAnswers { genres: GenreTag[]; place: Place; sound: Sound }

export const GENRE_LABELS: Record<GenreTag, string> = {
  blues: 'Blues', floyd: 'Atmospheric rock (Pink Floyd)', bollywood: 'Bollywood',
  metal: 'Hard rock and metal', pop: 'Pop and indie', jazz: 'Jazz and funk',
};

export type Archetype = 's' | 'lp' | 'superstrat' | 'semi' | 'acoustic';
export const ARCHETYPES: Record<Archetype, { name: string; build: string; sound: string; why: string }> = {
  s: {
    name: 'S-style (Stratocaster-type)', build: 'Double-cutaway, three single-coil pickups, 5-way switch, often a tremolo arm.',
    sound: 'Bright, glassy, bell-like — sings on bends.',
    why: 'The go-to for blues and the atmospheric, Gilmour-style lead sound, and lovely for clean film-song melodies.',
  },
  lp: {
    name: 'LP-style (Les Paul-type)', build: 'Single-cutaway, solid heavy body, two humbuckers.',
    sound: 'Thick, warm, long sustain.',
    why: 'Fat rock rhythm, creamy blues-rock leads, and quiet even with a lot of gain.',
  },
  superstrat: {
    name: 'Superstrat (HSS)', build: 'S-style shape with a humbucker at the bridge and single coils elsewhere.',
    sound: 'Glassy cleans plus heavy, noise-free distortion.',
    why: 'The most versatile choice if you love several genres at once.',
  },
  semi: {
    name: 'Semi-hollow', build: 'Thinline body with a solid centre block, two humbuckers, f-holes.',
    sound: 'Round, airy and woody.',
    why: 'Smooth for jazz and funk chords, and warm, vocal blues tones.',
  },
  acoustic: {
    name: 'Electro-acoustic (as a second guitar)', build: 'Acoustic body with a built-in pickup and preamp.',
    sound: 'Natural, unplugged strum — plug in when you need to.',
    why: 'Sing-alongs and film songs around friends. Keep learning electric too; the skills transfer.',
  },
};

const GENRE_WEIGHTS: Record<GenreTag, Partial<Record<Archetype, number>>> = {
  blues: { s: 2, semi: 2, lp: 1 },
  floyd: { s: 3, superstrat: 1 },
  bollywood: { s: 2, acoustic: 2, superstrat: 1 },
  metal: { superstrat: 3, lp: 2 },
  pop: { s: 2, superstrat: 1, semi: 1 },
  jazz: { semi: 3, s: 1 },
};
const GENRE_FX: Record<GenreTag, string[]> = {
  blues: ['Overdrive'], floyd: ['Delay', 'Compressor', 'Fuzz', 'Reverb'], bollywood: ['Chorus', 'Reverb', 'Delay'],
  metal: ['Distortion', 'Noise gate'], pop: ['Chorus', 'Compressor'], jazz: ['Reverb'],
};
const GENRE_PRESET: Record<GenreTag, string> = {
  blues: 'blues-crunch', floyd: 'floyd-lead', bollywood: 'film-clean', metal: 'metal', pop: 'film-clean', jazz: 'film-clean',
};

export interface StyleResult {
  guitar: Archetype;
  runnerUp: Archetype;
  scores: Record<Archetype, number>;
  amp: string;
  pedals: string[];
  strings: string;
  preset: string;
  tracks: string[];
}

export function recommendStyle(a: StyleAnswers): StyleResult {
  const scores: Record<Archetype, number> = { s: 0, lp: 0, superstrat: 0, semi: 0, acoustic: 0 };
  const add = (w: Partial<Record<Archetype, number>>) => { for (const [k, v] of Object.entries(w)) scores[k as Archetype] += v!; };
  a.genres.forEach((g) => add(GENRE_WEIGHTS[g]));
  add(a.sound === 'bright' ? { s: 2, superstrat: 1 } : a.sound === 'warm' ? { lp: 2, semi: 2 } : { superstrat: 2, s: 1 });
  if (a.place === 'singalong') add({ acoustic: 3 });
  // Loving three or more very different styles favours the all-rounder.
  if (a.genres.length >= 3) add({ superstrat: 2 });

  // The acoustic is a companion suggestion: never the main electric pick.
  const electric = (Object.keys(scores) as Archetype[]).filter((k) => k !== 'acoustic');
  const ranked = [...electric].sort((x, y) => scores[y] - scores[x] || electric.indexOf(x) - electric.indexOf(y));
  const guitar = ranked[0];
  const runnerUp = scores.acoustic >= scores[ranked[1]] ? 'acoustic' : ranked[1];

  const amp = {
    headphones: 'A small modelling amp or headphone amp — quiet practice with every sound built in.',
    friends: 'A 20–30 W modelling amp: loud enough to jam, with effects built in.',
    singalong: 'A small acoustic/combo amp that takes both your guitar and a mic, or a 20 W modelling amp.',
    stage: 'A 30 W+ tube or high-end modelling amp, plus a pedalboard for your key effects.',
  }[a.place];

  const pedals = [...new Set(a.genres.flatMap((g) => GENRE_FX[g]))];
  const strings = a.genres.includes('metal') ? '10–46 (or 10–52 for lower tunings)'
    : a.genres.includes('blues') && a.sound === 'warm' ? '10–46, moving to 11s once bends feel easy'
    : '9–42 while you build strength, then try 10–46';
  const tracks = a.genres.filter((g) => g === 'blues' || g === 'floyd' || g === 'bollywood');
  return { guitar, runnerUp, scores, amp, pedals, strings, preset: GENRE_PRESET[a.genres[0] ?? 'pop'], tracks };
}
