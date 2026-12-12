import { useEffect, useState } from 'preact/hooks';
import { GENRES, findGenre, type Genre } from '../content/genres';
import {
  AMP_PRESETS, ARCHETYPES, GENRE_LABELS, recommendStyle, type GenreTag, type Place, type Sound, type StyleAnswers,
} from '../content/gear';
import { useProgress, setProgress } from '../state/store';
import type { Progress, NodeStatus } from '../state/progress';
import { navigate } from '../router';
import { Cable, GAP, LessonNode, SWAY } from './Learn';
import { AmpFace } from '../components/Amp';
import { BodyShape } from '../components/Bodies';
import { Close } from '../components/Icons';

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
    <div style={{ display: 'grid', gap: '20px', paddingTop: '22px' }}>
      <h1>Genres</h1>
      <p class="muted" style={{ margin: '-8px 0 0' }}>Short courses in the styles you love. Each one starts gently, so you can begin any time.</p>

      <a class="finder-card" href="#/style">
        <div>
          <h2>{result ? 'Your guitar style' : 'Find your guitar style'}</h2>
          <p>{result ? `Best match: ${ARCHETYPES[result.guitar].name}. Tap to see your amp, pedals and settings.` : 'Tell us what you love to listen to. Get the guitar, amp, pedals and settings that suit it — in under a minute.'}</p>
          <span class="btn amber">{result ? 'See my match' : 'Take the quiz'}</span>
        </div>
        <div class="finder-art paint-pink" aria-hidden="true"><BodyShape kind={result?.guitar ?? 's'} size={104} /></div>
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

// ---------- One genre's path ----------
export function GenreTrack({ id }: { id: string }) {
  const g = findGenre(id);
  const p = useProgress();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!(e.target as Element).closest('.node, .popover')) setSel(null); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  if (!g) { navigate('/genres'); return null; }
  const pts = g.lessons.map((_, i) => [SWAY[(i * 2) % SWAY.length], i * GAP + GAP / 2] as const);
  const lit = g.lessons.filter((l) => p.lessons[l.id]).length;
  return (
    <section class={`paint-${g.paint}`} style={{ paddingTop: '8px' }}>
      <a class="link" href="#/genres" style={{ display: 'inline-block', margin: '10px 0 0' }}>All genres</a>
      <div class="stage-banner" style={{ position: 'static' }}>
        <div>
          <div class="lvl">Genre course</div>
          <h2>{g.title}</h2>
        </div>
      </div>
      <p class="muted" style={{ margin: '0 4px 40px', fontSize: '15px' }}>{g.tagline} {g.heroes}</p>
      <div class="trail" style={{ height: `${g.lessons.length * GAP + 40}px` }}>
        <Cable pts={pts} litUntil={lit} />
        {g.lessons.map((l, i) => {
          const st = genreStatus(p, g, i);
          return (
            <LessonNode key={l.id} x={pts[i][0]} y={pts[i][1]} status={st} label={l.title} selected={sel === i}
              onClick={() => setSel(sel === i ? null : i)}>
              {sel === i && (
                <div class={`popover ${st === 'locked' ? 'locked' : ''}`} role="dialog" aria-label={l.title}>
                  <span class="level-chip">{l.level}</span>
                  <h3>{l.title}</h3>
                  <p>{st === 'locked' ? 'Finish the lesson before this one to unlock it.' : l.summary}</p>
                  {st !== 'locked' && (
                    <button class="btn wide" type="button" onClick={() => navigate(`/lesson/${l.id}`)}>
                      {st === 'done' ? 'Practise again' : 'Start lesson'}
                    </button>
                  )}
                </div>
              )}
            </LessonNode>
          );
        })}
        {g.lessons.map((l, i) => (
          <span key={`lv${l.id}`} class="node-level" style={{ left: `calc(50% + ${pts[i][0] + (pts[i][0] >= 0 ? -70 : 70)}px)`, top: `${pts[i][1]}px` }}>
            {l.level}
          </span>
        ))}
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
          <div class="burst" style={{ margin: '48px 0 56px' }}><BodyShape kind={r.guitar} size={84} /></div>
          <p class="muted" style={{ fontWeight: 700, margin: 0 }}>Best match for {answers.genres.map((x) => GENRE_LABELS[x]).join(', ')}</p>
          <h1 style={{ textAlign: 'center' }}>{g.name}</h1>
          <p style={{ textAlign: 'center', maxWidth: '52ch' }}>{g.why}</p>
          <div class="fact-row">
            <div><b>Build</b><span>{g.build}</span></div>
            <div><b>Sound</b><span>{g.sound}</span></div>
          </div>
        </section>

        <section class="panel">
          <h3>Also worth a look: {second.name}</h3>
          <p class="muted" style={{ margin: 0 }}>{second.why}</p>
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
              return <a key={t} class={`btn paint-${gen.paint}`} href={`#/genre/${t}`} style={{ textDecoration: 'none' }}>{gen.title} course</a>;
            })}
          </section>
        )}

        <div style={{ display: 'grid', gap: '12px' }}>
          <a class="btn ghost" href="#/gear" style={{ textDecoration: 'none' }}>Open the gear guide</a>
          <button class="link" type="button" onClick={onRetake}>Retake the quiz</button>
        </div>
      </div>
    </div>
  );
}
