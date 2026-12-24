import { render } from 'preact';
import './styles/app.css';
import { useRoute } from './router';
import { useProgress } from './state/store';
import { streak } from './state/progress';
import { Learn } from './screens/Learn';
import { LessonScreen, PracticeScreen, TestScreen } from './screens/Session';
import { GoalPanel, Onboarding, PracticeHub, ProgressScreen, StreakPanel, Tools } from './screens/Other';
import { Amp, Bars, Flame, Fork, Logo, Loop, Pick, Trail, Wave } from './components/Icons';
import { GenresHub, GenreTrack, StyleFinder } from './screens/Genres';
import { GearGuide } from './screens/Gear';
import { currentLesson } from './state/progress';
import { Notes } from './screens/Notes';

const NAV = [
  { path: '', label: 'Course', Icon: Trail, mobile: true },
  { path: 'practice-hub', label: 'Practice', Icon: Loop, mobile: true },
  { path: 'genres', label: 'Genres', Icon: Wave, mobile: true },
  { path: 'gear', label: 'Gear', Icon: Amp, mobile: true },
  { path: 'tools', label: 'Tuner', Icon: Fork, mobile: false },
  { path: 'progress', label: 'Progress', Icon: Bars, mobile: true },
];
/** Which nav item a route belongs to. */
const SECTION: Record<string, string> = { genre: 'genres', style: 'genres', notes: '' };

function App() {
  const route = useRoute();
  const p = useProgress();
  const [page, arg] = route;

  if (!p.onboarded) return <Onboarding />;
  if (page === 'lesson') return <LessonScreen key={arg} id={arg} />;
  if (page === 'test') return <TestScreen key={arg} stageId={arg} />;
  if (page === 'practice') return <PracticeScreen />;
  if (page === 'style') return <StyleFinder />;

  const body = page === 'tools' ? <Tools />
    : page === 'progress' ? <ProgressScreen />
    : page === 'practice-hub' ? <PracticeHub />
    : page === 'genres' ? <GenresHub />
    : page === 'genre' ? <GenreTrack key={arg} id={arg} />
    : page === 'gear' ? <GearGuide />
    : page === 'notes' ? <Notes key={arg} id={arg} />
    : <Learn />;
  const s = streak(p);
  const cur = currentLesson(p);
  const here = SECTION[page ?? ''] ?? page ?? '';

  return (
    <div class="shell">
      <nav class="rail" aria-label="Main">
        <a class="brand" href="#/"><Logo /><span class="word">fretwork</span></a>
        {NAV.map(({ path, label, Icon }) => (
          <a key={path} href={`#/${path}`} aria-current={here === path ? 'page' : undefined}><Icon />{label}</a>
        ))}
      </nav>
      <header class="topbar">
        <a class="brand" href="#/" aria-label="Fretwork home"><Logo /><span class="word">fretwork</span></a>
        <div class="statrow">
          <a class="iconbtn tuner-btn" href="#/tools" aria-label="Tuner and metronome"><Fork /></a>
          <span class={`stat streak ${s ? '' : 'cold'}`} aria-label={`${s} day streak`}><Flame />{s}</span>
          <span class="stat xp" aria-label={`${p.xp} XP`}><Pick width={20} height={22} />{p.xp}</span>
        </div>
      </header>
      <main class="main" id="main">{body}</main>
      <aside class="aside" aria-label="Your day">
        <div class="statrow" style={{ justifyContent: 'flex-end', padding: '8px 4px' }}>
          <span class={`stat streak ${s ? '' : 'cold'}`}><Flame />{s}</span>
          <span class="stat xp"><Pick width={20} height={22} />{p.xp} XP</span>
        </div>
        <StreakPanel p={p} />
        <GoalPanel p={p} />
        {cur && (
          <div class={`panel tint paint-${cur.stage.paint}`} style={{ display: 'grid', gap: '10px' }}>
            <h3>Up next</h3>
            <p style={{ margin: 0 }}><strong>{cur.lesson.title}</strong><br /><span class="muted">{cur.lesson.summary}</span></p>
            <a class="btn" href={`#/lesson/${cur.lesson.id}`}>Continue</a>
          </div>
        )}
      </aside>
      <nav class="tabbar" aria-label="Main">
        {NAV.filter((n) => n.mobile).map(({ path, label, Icon }) => (
          <a key={path} href={`#/${path}`} aria-current={here === path ? 'page' : undefined}><Icon />{label}</a>
        ))}
      </nav>
    </div>
  );
}

render(<App />, document.getElementById('app')!);

// Look for a new version whenever the app comes back into view and once an hour while it stays open,
// so a fresh deploy reaches people without them having to reload twice.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const check = () => navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => undefined);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void check(); });
  setInterval(check, 60 * 60 * 1000);
}
