import { useState } from 'preact/hooks';
import { GENRES, findGenre, type Genre } from '../content/genres';
import {
  AMP_PRESETS, ARCHETYPES, GENRE_LABELS, recommendStyle, type GenreTag, type Place, type Sound, type StyleAnswers,
} from '../content/gear';
import { useProgress, setProgress } from '../state/store';
import type { Progress, NodeStatus } from '../state/progress';
import { navigate } from '../router';
import { AmpFace } from '../components/Amp';
import { Guitar, type ModelId } from '../components/guitar/Guitars';
import { Check, Close, Lock, Play } from '../components/Icons';

/** Style-finder archetypes drawn with the matching realistic guitar. */
export const MODEL_FOR: Record<string, ModelId> = { s: 's', lp: 'single', superstrat: 'super', semi: 'semi', acoustic: 'acoustic' };

const genreStatus = (p: Progress, g: Genre, i: number): NodeStatus => {
  if (p.lessons[g.lessons[i].id]) return 'done';
  const firstOpen = g.lessons.findIndex((l) => !p.lessons[l.id]);
  return i === firstOpen ? 'current' : 'locked';
};

// ---------- Hub ----------
export function GenresHub() {
  const p = useProgress();
  const result = p.style ? recommendStyle(p.style) : null;
  return (
    <div class="stack">
      <header class="page-head">
        <h1>Genre courses</h1>
        <p>Short courses in the styles you love, alongside the main course. Each starts gently and builds up.</p>
      </header>

      <a class="finder-card" href="#/style">
        <div>
          <h3>{result ? 'Your guitar style' : 'Which guitar suits your music?'}</h3>
          <p>{result ? `Best match: ${ARCHETYPES[result.guitar].name}. See the amp, pedals and settings for it.` : 'Answer three questions about what you listen to and get a guitar type, amp, pedals and starting settings.'}</p>
          <span class="btn amber small" style={{ marginTop: '12px' }}>{result ? 'See my match' : 'Take the quiz'}</span>
        </div>
        <div class="finder-art" aria-hidden="true"><Guitar model={MODEL_FOR[result?.guitar ?? 's']} id="finder-art" /></div>
      </a>

      {GENRES.map((g) => {
        const done = g.lessons.filter((l) => p.lessons[l.id]).length;
        const next = g.lessons.find((l) => !p.lessons[l.id]);
        return (
          <a key={g.id} href={`#/genre/${g.id}`} class={`genre-card paint-${g.paint}`}>
            <div class="genre-head">
              <h2>{g.title}</h2>
              <span class="genre-count">{done} of {g.lessons.length}</span>
            </div>
            <p class="genre-tag">{g.tagline}</p>
            <p class="genre-heroes">{g.heroes}</p>
            <div class="genre-progress"><i style={{ width: `${(done / g.lessons.length) * 100}%` }} /></div>
            <span class="genre-cta">{next ? (done ? `Continue: ${next.title}` : `Start: ${next.title}`) : 'Completed — replay any lesson'}</span>
          </a>
        );
      })}
    </div>
  );
}

// ---------- One genre's course ----------
export function GenreTrack({ id }: { id: string }) {
  const g = findGenre(id);
  const p = useProgress();
  if (!g) { navigate('/genres'); return null; }
  const done = g.lessons.filter((l) => p.lessons[l.id]).length;
  return (
    <section class={`stage paint-${g.paint}`}>
      <a class="link" href="#/genres">All genre courses</a>
      <div class="stage-head" style={{ marginTop: '10px' }}>
        <div class="lvl">Genre course</div>
        <h2>{g.title}</h2>
        <span class="count">{done} / {g.lessons.length}</span>
        <p>{g.tagline} {g.heroes}</p>
      </div>
      <div class="module">
        <ol class="lessons">
          {g.lessons.map((l, i) => {
            const st = genreStatus(p, g, i);
            const inner = (
              <>
                <span class="num" aria-hidden="true">{st === 'done' ? <Check /> : st === 'locked' ? <Lock /> : i + 1}</span>
                <span class="t"><strong>{l.title}</strong><span>{l.summary} <em class="mins">{l.level}</em></span></span>
                <span class="go">{st === 'current' ? <><Play /> Start</> : st === 'done' ? 'Notes' : ''}</span>
              </>
            );
            return (
              <li key={l.id}>
                {st === 'locked'
                  ? <div class="lesson-row locked">{inner}</div>
                  : <a class={`lesson-row ${st}`} href={st === 'done' ? `#/notes/${l.id}` : `#/lesson/${l.id}`}>{inner}</a>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ---------- Style finder ----------
const PLACES: [Place, string, string][] = [
  ['headphones', 'At home, often on headphones', 'Quiet practice is a must'],
  ['friends', 'Jamming with friends', 'Needs to be loud enough for a band'],
  ['singalong', 'Singing along at gatherings', 'Film songs, campfires, parties'],
  ['stage', 'On a stage someday', 'Gigs, college fests, open mics'],
];
const SOUNDS: [Sound, string, string][] = [
  ['bright', 'Bright and glassy', 'Clear, sparkly, bell-like notes'],
  ['warm', 'Warm and thick', 'Round, creamy, heavy'],
  ['both', 'A bit of both', 'Sparkly cleans and big distortion'],
];

export function StyleFinder() {
  const p = useProgress();
  const [step, setStep] = useState(p.style ? 3 : 0);
  const [a, setA] = useState<StyleAnswers>(p.style ?? { genres: [], place: 'headphones', sound: 'both' });
  const [placeSet, setPlaceSet] = useState(!!p.style);
  const [soundSet, setSoundSet] = useState(!!p.style);

  if (step === 3) return <StyleResultView answers={a} onRetake={() => { setStep(0); setPlaceSet(false); setSoundSet(false); }} />;

  const canGo = step === 0 ? a.genres.length > 0 : step === 1 ? placeSet : soundSet;
  const toggle = (g: GenreTag) => setA({ ...a, genres: a.genres.includes(g) ? a.genres.filter((x) => x !== g) : [...a.genres, g] });
  return (
    <div class="onboard paint-pink">
      <header class="player-head">
        <button class="iconbtn" type="button" aria-label="Close" onClick={() => navigate('/genres')}><Close /></button>
        <div class="bar"><i style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
      </header>
      <div class="body">
        {step === 0 && (
          <>
            <h1>What do you love to listen to?</h1>
            <p class="muted">Pick as many as you like.</p>
            <div class="choices" role="group" aria-label="Genres">
              {(Object.keys(GENRE_LABELS) as GenreTag[]).map((g) => (
                <button key={g} type="button" aria-pressed={a.genres.includes(g)} class={`tile ${a.genres.includes(g) ? 'selected' : ''}`} onClick={() => toggle(g)}>
                  <span class="key">{a.genres.includes(g) ? '✓' : ''}</span>{GENRE_LABELS[g]}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h1>Where will you mostly play?</h1>
            <div class="choices" role="radiogroup">
              {PLACES.map(([v, l, d]) => (
                <button key={v} type="button" role="radio" aria-checked={placeSet && a.place === v} class={`tile ${placeSet && a.place === v ? 'selected' : ''}`}
                  onClick={() => { setA({ ...a, place: v }); setPlaceSet(true); }}>
                  <span>{l}<br /><small class="muted" style={{ fontWeight: 400 }}>{d}</small></span>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Which sound makes you want to play?</h1>
            <div class="choices" role="radiogroup">
              {SOUNDS.map(([v, l, d]) => (
                <button key={v} type="button" role="radio" aria-checked={soundSet && a.sound === v} class={`tile ${soundSet && a.sound === v ? 'selected' : ''}`}
                  onClick={() => { setA({ ...a, sound: v }); setSoundSet(true); }}>
                  <span>{l}<br /><small class="muted" style={{ fontWeight: 400 }}>{d}</small></span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <footer class="foot">
        <div class="foot-inner">
          {step > 0 ? <button class="btn ghost" type="button" onClick={() => setStep(step - 1)}>Back</button> : <span />}
          <button class="btn" type="button" disabled={!canGo}
            onClick={() => {
              if (step < 2) { setStep(step + 1); return; }
              setProgress({ ...p, style: a });
              setStep(3);
            }}>
            {step < 2 ? 'Continue' : 'Show my style'}
          </button>
        </div>
      </footer>
    </div>
  );
}

function StyleResultView({ answers, onRetake }: { answers: StyleAnswers; onRetake: () => void }) {
  const r = recommendStyle(answers);
  const g = ARCHETYPES[r.guitar];
  const second = ARCHETYPES[r.runnerUp];
  const preset = AMP_PRESETS.find((x) => x.id === r.preset)!;
  return (
    <div class="style-result">
      <header class="player-head">
        <button class="iconbtn" type="button" aria-label="Close" onClick={() => navigate('/genres')}><Close /></button>
        <span class="muted" style={{ fontWeight: 700 }}>Your guitar style</span>
      </header>
      <div class="style-body">
        <section class="match paint-pink">
          <div class="model-wrap"><Guitar model={MODEL_FOR[r.guitar]} id="match" title={g.name} /></div>
          <p class="muted" style={{ fontWeight: 700, margin: 0 }}>Best match for {answers.genres.map((x) => GENRE_LABELS[x]).join(', ')}</p>
          <h1 style={{ textAlign: 'center' }}>{g.name}</h1>
          <p style={{ textAlign: 'center', maxWidth: '52ch' }}>{g.why}</p>
          <div class="fact-row">
            <div><b>Build</b><span>{g.build}</span></div>
            <div><b>Sound</b><span>{g.sound}</span></div>
          </div>
        </section>

        <section class="panel" style={{ display: 'grid', gridTemplateColumns: '72px 1fr', gap: '14px', alignItems: 'center' }}>
          <div class="model-wrap"><Guitar model={MODEL_FOR[r.runnerUp]} id="second" title={second.name} /></div>
          <div>
            <h3>Also worth a look: {second.name}</h3>
            <p class="muted" style={{ margin: 0 }}>{second.why}</p>
          </div>
        </section>

        <section class="panel">
          <h3>Amp</h3>
          <p style={{ margin: 0 }}>{r.amp}</p>
        </section>

        <section class="panel">
          <h3>Pedals to explore</h3>
          <div class="chips">{r.pedals.map((x) => <span key={x} class="chip-static">{x}</span>)}</div>
        </section>

        <section class="panel">
          <h3>Strings</h3>
          <p style={{ margin: 0 }}>{r.strings}</p>
        </section>

        <section>
          <h2 style={{ margin: '8px 0 12px' }}>Starting amp settings: {preset.name}</h2>
          <AmpFace knobs={preset.knobs} name={preset.name} />
          <p class="muted" style={{ marginTop: '12px' }}>Pickup: {preset.pickup}. Effects: {preset.fx.join(', ')}. {preset.note}</p>
        </section>

        {r.tracks.length > 0 && (
          <section class="panel" style={{ display: 'grid', gap: '10px' }}>
            <h3>Courses for you</h3>
            {r.tracks.map((t) => {
              const gen = findGenre(t)!;
              return <a key={t} class={`btn paint-${gen.paint}`} href={`#/genre/${t}`}>{gen.title} course</a>;
            })}
          </section>
        )}

        <div style={{ display: 'grid', gap: '12px' }}>
          <a class="btn ghost" href="#/gear">Open the gear guide</a>
          <button class="link" type="button" onClick={onRetake}>Retake the quiz</button>
        </div>
      </div>
    </div>
  );
}
