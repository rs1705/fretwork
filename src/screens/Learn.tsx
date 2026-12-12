import { useEffect, useState } from 'preact/hooks';
import { ALL_LESSONS, STAGES, type LessonRef } from '../content';
import type { Stage } from '../content/types';
import {
  lessonStatus, testStatus, stageUnlocked, currentLesson, type NodeStatus, type Progress, PASS_MARK,
} from '../state/progress';
import { useProgress } from '../state/store';
import { Check, Lock, Note, PICK_PATH, Star, Trophy } from '../components/Icons';
import { navigate } from '../router';

export const SWAY = [0, 54, 84, 54, 0, -54, -84, -54];
export const GAP = 112;

type Sel = { kind: 'lesson'; ref: LessonRef } | { kind: 'test'; stage: Stage } | null;

export function Learn() {
  const p = useProgress();
  const [sel, setSel] = useState<Sel>(null);
  const cur = currentLesson(p);

  useEffect(() => {
    const el = document.querySelector('.node.current, .node.checkpoint.ready');
    el?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
  }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.node, .popover')) setSel(null);
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  return (
    <div>
      {STAGES.map((stage, si) => (
        <StageBlock key={stage.id} stage={stage} si={si} p={p} sel={sel} setSel={setSel} currentId={cur?.lesson.id} />
      ))}
      <a class="finder-card slim" href="#/genres" style={{ marginTop: '48px' }}>
        <div>
          <h3>Blues, atmospheric rock and Bollywood</h3>
          <p>Short genre courses you can start any time, alongside the main path.</p>
        </div>
        <span class="btn amber small">Explore genres</span>
      </a>
    </div>
  );
}

function StageBlock({ stage, si, p, sel, setSel, currentId }: {
  stage: Stage; si: number; p: Progress; sel: Sel; setSel: (s: Sel) => void; currentId?: string;
}) {
  const unlocked = stageUnlocked(p, stage);
  const ts = testStatus(p, stage);
  const prev = STAGES[si - 1];
  return (
    <section class={`paint-${stage.paint}`} aria-labelledby={`stage-${stage.id}`}>
      <div class={`stage-banner ${unlocked ? '' : 'locked'}`}>
        <div>
          <div class="lvl">Stage {si + 1}: {stage.level}</div>
          <h2 id={`stage-${stage.id}`}>{stage.title}</h2>
        </div>
        {ts === 'early' && (
          <button class="btn" type="button" onClick={() => navigate(`/test/${stage.id}`)}>Test out</button>
        )}
        {!unlocked && <Lock width={28} height={28} />}
      </div>
      <p class="muted" style={{ margin: '0 4px 6px', fontSize: '15px' }}>
        {unlocked ? stage.blurb : `Pass the ${prev.level} checkpoint to unlock. ${stage.blurb}`}
      </p>
      {stage.units.map((unit, ui) => {
        const refs = ALL_LESSONS.filter((r) => r.unit === unit);
        const isLast = ui === stage.units.length - 1;
        const nodes = refs.map((ref, i) => ({ x: SWAY[(i + ui * 3) % SWAY.length], ref }));
        const count = nodes.length + (isLast ? 1 : 0);
        const height = count * GAP + 10;
        const pts = [...nodes.map((n) => n.x), ...(isLast ? [0] : [])].map((x, i) => [x, i * GAP + GAP / 2] as const);
        return (
          <div key={unit.id}>
            <div class="unit-label">Unit {ui + 1}: {unit.title}</div>
            <div class="trail" style={{ height: `${height}px` }}>
              <Cable pts={pts} litUntil={nodes.filter((n) => p.lessons[n.ref.lesson.id]).length} />
              {nodes.map(({ x, ref }, i) => {
                const st = lessonStatus(p, ref);
                const isCur = ref.lesson.id === currentId;
                return (
                  <LessonNode key={ref.lesson.id} x={x} y={i * GAP + GAP / 2} status={isCur ? 'current' : st}
                    selected={sel?.kind === 'lesson' && sel.ref === ref}
                    onClick={() => setSel(sel?.kind === 'lesson' && sel.ref === ref ? null : { kind: 'lesson', ref })}
                    label={ref.lesson.title}>
                    {sel?.kind === 'lesson' && sel.ref === ref && <LessonPop refx={ref} status={st} p={p} />}
                  </LessonNode>
                );
              })}
              {isLast && (
                <Checkpoint stage={stage} status={ts} y={nodes.length * GAP + GAP / 2}
                  open={sel?.kind === 'test' && sel.stage === stage}
                  onClick={() => setSel(sel?.kind === 'test' && sel.stage === stage ? null : { kind: 'test', stage })} p={p} />
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** A guitar cable threading the nodes, with a jack plug at the start. */
export function Cable({ pts, litUntil }: { pts: readonly (readonly [number, number])[]; litUntil: number }) {
  if (pts.length < 2) return null;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const my = (y0 + y1) / 2;
    d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
  }
  let lit = '';
  if (litUntil > 0) {
    lit = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i <= Math.min(litUntil, pts.length - 1); i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const my = (y0 + y1) / 2;
      lit += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
    }
  }
  return (
    <svg class="cable" style={{ left: 'calc(50% - 1px)', width: '2px', height: '100%' }} aria-hidden="true">
      <path d={d} fill="none" stroke="var(--mute-dk)" stroke-width="9" stroke-linecap="round" />
      {lit && <path d={lit} fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round" />}
      {lit && <path d={lit} fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round" transform="translate(-2 0)" />}
    </svg>
  );
}

export function LessonNode({ x, y, status, onClick, label, selected, children }: {
  x: number; y: number; status: NodeStatus; onClick: () => void; label: string; selected: boolean; children?: any;
}) {
  const Glyph = status === 'done' ? Check : status === 'locked' ? Lock : Note;
  return (
    <>
      {status === 'current' && !selected && <div class="start-tag" style={{ left: `calc(50% + ${x}px)`, top: `${y}px` }}>Start</div>}
      <button type="button" class={`node ${status}`} style={{ left: `calc(50% + ${x}px)`, top: `${y}px` }}
        aria-label={`${label}, ${status === 'done' ? 'completed' : status === 'locked' ? 'locked' : 'available'}`} aria-expanded={selected}
        onClick={onClick}>
        <svg viewBox="-4 -4 86 94">
          <path d={PICK_PATH} class="ring" transform="translate(39 41) scale(1.16) translate(-39 -41)" />
          <path d={PICK_PATH} class="pick-shadow" transform="translate(0 6)" />
          <g class="pick-face">
            <path d={PICK_PATH} class="pick-body" />
            <path d="M14 18c8-8 20-10 30-9" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round" fill="none" />
            <g class="glyph" transform="translate(23 19)"><Glyph width={32} height={32} /></g>
          </g>
        </svg>
      </button>
      {children && <div class="popover-anchor" style={{ position: 'absolute', left: `calc(50% + ${x}px)`, top: `${y + 52}px`, zIndex: 15 }}>{children}</div>}
    </>
  );
}

function LessonPop({ refx, status, p }: { refx: LessonRef; status: NodeStatus; p: Progress }) {
  const locked = status === 'locked';
  const best = p.lessons[refx.lesson.id]?.best;
  return (
    <div class={`popover ${locked ? 'locked' : ''}`} role="dialog" aria-label={refx.lesson.title}>
      <h3>{refx.lesson.title}</h3>
      <p>{locked ? 'Finish the lessons before this one to unlock it.' : refx.lesson.summary}</p>
      {!locked && (
        <button class="btn wide" type="button" onClick={() => navigate(`/lesson/${refx.lesson.id}`)}>
          {status === 'done' ? `Practise again${best !== undefined ? ` (best ${Math.round(best * 100)}%)` : ''}` : 'Start lesson'}
        </button>
      )}
    </div>
  );
}

function Checkpoint({ stage, status, y, open, onClick, p }: {
  stage: Stage; status: ReturnType<typeof testStatus>; y: number; open: boolean; onClick: () => void; p: Progress;
}) {
  const passed = status === 'passed';
  const next = STAGES[STAGES.indexOf(stage) + 1];
  const best = p.tests[stage.id]?.best;
  const cls = passed ? 'done' : status === 'ready' ? 'current ready' : 'locked';
  return (
    <>
      <button type="button" class={`node checkpoint ${cls}`} style={{ left: '50%', top: `${y}px` }}
        aria-label={`${stage.level} checkpoint, ${passed ? 'passed' : status === 'ready' ? 'ready' : 'not ready'}`} aria-expanded={open}
        onClick={onClick}>
        <svg viewBox="-4 -4 86 94">
          <path d={PICK_PATH} class="ring" transform="translate(39 41) scale(1.14) translate(-39 -41)" />
          <path d={PICK_PATH} class="pick-shadow" transform="translate(0 6)" />
          <g class="pick-face">
            <path d={PICK_PATH} class="pick-body" />
            <path d={PICK_PATH} fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3" transform="translate(39 41) scale(.82) translate(-39 -41)" />
            <g class="glyph" transform="translate(23 19)">{passed ? <Star width={32} height={32} /> : <Trophy width={32} height={32} />}</g>
          </g>
        </svg>
      </button>
      {open && (
        <div style={{ position: 'absolute', left: '50%', top: `${y + 68}px`, zIndex: 15 }}>
          <div class={`popover ${status === 'locked' ? 'locked' : ''}`} role="dialog" aria-label={`${stage.level} checkpoint`}>
            <h3>{stage.level} checkpoint</h3>
            <p>
              {passed ? `Passed with ${Math.round((best ?? 1) * 100)}%. ${next ? `${next.level} is open.` : 'You finished the course.'}`
                : status === 'locked' ? 'Unlock this stage first.'
                : `${stage.test.length} questions, some played on your guitar. Score ${PASS_MARK * 100}% or more${next ? ` to unlock ${next.level}` : ''}.`}
              {status === 'early' && ' You can try it now to skip ahead.'}
            </p>
            {status !== 'locked' && (
              <button class="btn wide" type="button" onClick={() => navigate(`/test/${stage.id}`)}>
                {passed ? 'Retake checkpoint' : 'Start checkpoint'}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
