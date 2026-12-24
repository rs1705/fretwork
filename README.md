# Fretwork

A step-by-step electric guitar course for complete beginners. It teaches one skill per lesson,
gives you timed practice with a metronome, records your progress (chord changes per minute, clean
tempos), checks your playing through the microphone, and tells you when you are ready to move on.

**Open it:** https://rs1705.github.io/fretwork/ (works on a phone; use "Add to Home Screen" to install it).

## The course

Three stages, 13 modules, 55 lessons, each with a goal, numbered how-to steps with labelled
diagrams, common mistakes and fixes, quick checks, timed practice and a move-on checklist.
Each stage ends in a checkpoint (80% to unlock the next).

| Stage | Modules |
| --- | --- |
| **1. Basics: start from zero** | Before you play (parts, plugging in, tuning, posture, the pick, fretting a clean note, the 1-2-3-4 warm-up, chord boxes and tab) · First chords: Em, A, D, one-minute changes, strumming in time · E, the A–D–E three-chord trick and a first riff · Am, Dm, down-up strumming and the essential pattern · G, C, four-chord loops and a daily routine |
| **2. Intermediate: rock and blues foundations** | Notes on strings 6 and 5, power chords, palm muting · Alternate picking, hammer-ons and pull-offs, minor pentatonic box 1, first improvising · Fmaj7 and small F, sus chords, dominant sevenths · 12-bar blues, shuffle and boogie riff, a first lick |
| **3. Advanced: play anywhere on the neck** | E- and A-shape barre chords · Slides, in-tune bends, vibrato, pentatonic box 2 · Octaves, the major scale, chords in a key, CAGED · Sixteenth-note rhythm, improvising over changes, tone and effects, how to practise |

The order follows how widely used beginner courses and teachers sequence the basics (set-up and
technique first, then open chords one at a time with timed "one-minute changes", then rhythm:
down-strums, down-up eighths, then a full pattern). All riffs and licks are written for this app;
no copyrighted songs are included.

Also: genre courses (blues, atmospheric rock, Bollywood), a guitar-style finder, a gear guide with
amp settings by style, a tuner and a metronome.

## Diagrams

All instrument drawings are SVG, drawn to real proportions (1 unit ≈ 1 mm, 25.5″ scale, fret
positions from equal temperament). The S-style body outline and pickguard were measured from the
Wikimedia Commons drawing *Red Fender Stratocaster.svg* and checked against photographs; the other
guitars were proportioned from photographs. Headstocks are generic, not any brand's design.

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # content, audio engine and progress rules
npm run build    # type-check + production build in dist/
```

The microphone needs a secure context (https or localhost). Sound is processed on the device and
never recorded or uploaded. Progress is stored in `localStorage`.

## Publish

Every push to `main` runs `.github/workflows/pages.yml`: it runs the tests, builds with
`BASE_PATH=/fretwork/` and publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

## Layout

- `src/content/` — the course as data (`basics.ts`, `intermediate.ts`, `advanced.ts`, `genres.ts`, `gear.ts`), with helpers in `build.ts`.
- `src/components/guitar/` — realistic guitar models and the labelled anatomy view.
- `src/components/` — fretboard, chord box, tab, strum pattern, hand, pick and posture diagrams; teaching steps and the practice timer (`Teach.tsx`); exercises.
- `src/audio/` — YIN pitch detection, chord matching, rhythm scoring (pure, tested); Web Audio synth, metronome, mic.
- `src/state/progress.ts` — unlock rules, scoring, streaks, practice records (pure, tested). `store.ts` persists it.
- `src/screens/` — course map, lesson notes, lesson and checkpoint player, practice routine, genres, gear, tools, progress, onboarding.

Adding a lesson is adding an object to a module's `lessons` — no UI code needed.
