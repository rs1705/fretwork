# Fretwork

Bite-sized electric guitar lessons for complete beginners, Duolingo-style, that listen to you play.

**Open it:** https://rs1705.github.io/fretwork/ (works on a phone; use "Add to Home Screen" to install it).

- **Path** of lesson "picks" threaded on a guitar cable, in three stages: Basics → Intermediate → Advanced.
- **Checkpoints** gate each stage: 80% to pass. Mic-checked tasks count fully; "I played it" counts half. You can test out early.
- **9 exercise types**: explain cards, multiple choice (incl. listen-and-pick and chord diagrams), tap-the-fretboard, word-bank ordering, play a note / bend (pitch detection), play a chord (chromagram), play a sequence, tap-along rhythm with metronome, and tuning.
- Missed questions return at the end of a lesson and feed the **Practice** review.
- XP, daily goal, streak, 15-week practice calendar. Tuner and metronome always one tap away.
- Offline-capable PWA. Progress stays in `localStorage`; audio never leaves the device.

## Run

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # audio engine + progress rules
npm run build    # type-check + production build in dist/
```

The microphone needs a secure context (https or localhost).

## Publish

Every push to `main` runs `.github/workflows/pages.yml`: it runs the tests, builds with
`BASE_PATH=/fretwork/` and publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

## Layout

- `src/content/` — curriculum as data (`basics.ts`, `intermediate.ts`, `advanced.ts`), theory helpers, step types.
- `src/audio/` — YIN pitch detection, chord matching, rhythm scoring (pure, tested); Web Audio synth, metronome, mic.
- `src/state/progress.ts` — unlock rules, scoring, streaks (pure, tested). `store.ts` persists it.
- `src/screens/` — path (`Learn`), lesson/checkpoint player, session summaries, tools, progress, onboarding.

Adding a lesson is adding an object to a stage's `units[].lessons` — no UI code needed.
