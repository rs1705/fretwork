// Pure progress rules. No DOM, no storage — see store.ts for persistence.
import { STAGES, ALL_LESSONS, type LessonRef } from '../content';
import type { Stage } from '../content/types';
import type { StyleAnswers } from '../content/gear';

export interface Progress {
  version: 1;
  onboarded: boolean;
  goalMin: number;
  sound: boolean;
  xp: number;
  lessons: Record<string, { best: number; times: number }>;
  tests: Record<string, { best: number; passed: boolean; attempts: number }>;
  /** Per local day: xp earned and seconds practised. */
  days: Record<string, { xp: number; seconds: number }>;
  /** Step keys ("lessonId#index") the learner got wrong, with a miss count. */
  weak: Record<string, number>;
  /** Answers from the style finder, if taken. */
  style?: StyleAnswers;
  /** Practice results by exercise id (e.g. chord changes per minute), oldest first. */
  logs: Record<string, { d: string; v: number }[]>;
  /** Ticked "ready to move on" items by step key. */
  checks: Record<string, number[]>;
}

export const PASS_MARK = 0.8;
/** A self-reported "I played it" counts for this much of a real mic pass. */
export const MANUAL_WEIGHT = 0.5;

export const emptyProgress = (): Progress => ({
  version: 1, onboarded: false, goalMin: 10, sound: true, xp: 0, lessons: {}, tests: {}, days: {}, weak: {}, logs: {}, checks: {},
});

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- Unlocking ----------
export function stageUnlocked(p: Progress, stage: Stage): boolean {
  const i = STAGES.indexOf(stage);
  return i <= 0 || !!p.tests[STAGES[i - 1].id]?.passed;
}

export type NodeStatus = 'done' | 'current' | 'open' | 'locked';

export function lessonStatus(p: Progress, ref: LessonRef): NodeStatus {
  if (p.lessons[ref.lesson.id]) return 'done';
  if (!stageUnlocked(p, ref.stage)) return 'locked';
  // A stage passed by testing out opens every lesson in it.
  if (p.tests[ref.stage.id]?.passed) return 'open';
  const inStage = ALL_LESSONS.filter((r) => r.stage === ref.stage);
  const pos = inStage.indexOf(ref);
  const prevDone = pos === 0 || !!p.lessons[inStage[pos - 1].lesson.id];
  if (!prevDone) return 'locked';
  return currentLesson(p)?.lesson.id === ref.lesson.id ? 'current' : 'open';
}

/** First unfinished lesson the learner may take, in path order. */
export function currentLesson(p: Progress): LessonRef | undefined {
  return ALL_LESSONS.find((r) => !p.lessons[r.lesson.id] && stageUnlocked(p, r.stage) && !p.tests[r.stage.id]?.passed);
}

export function stageLessonsDone(p: Progress, stage: Stage): boolean {
  return stage.units.every((u) => u.lessons.every((l) => p.lessons[l.id]));
}

export type TestStatus = 'passed' | 'ready' | 'early' | 'locked';
/** ready = all lessons done; early = may try to test out now. */
export function testStatus(p: Progress, stage: Stage): TestStatus {
  if (p.tests[stage.id]?.passed) return 'passed';
  if (!stageUnlocked(p, stage)) return 'locked';
  return stageLessonsDone(p, stage) ? 'ready' : 'early';
}

// ---------- Scoring ----------
export interface StepResult { correct: boolean; manual?: boolean; ref?: string; key?: string }

export function scoreResults(results: StepResult[]): number {
  if (!results.length) return 1;
  const pts = results.reduce((a, r) => a + (r.correct ? (r.manual ? MANUAL_WEIGHT : 1) : 0), 0);
  return pts / results.length;
}

/** Units with at least one miss, worst first. */
export function weakUnits(results: StepResult[]): string[] {
  const miss = new Map<string, number>();
  for (const r of results) if (r.ref && (!r.correct || r.manual)) miss.set(r.ref, (miss.get(r.ref) ?? 0) + (r.correct ? 0.5 : 1));
  return [...miss.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

export const lessonXp = (accuracy: number) => 10 + Math.round(accuracy * 5);
export const TEST_XP = 30;

// ---------- Applying outcomes ----------
export function completeLesson(p: Progress, lessonId: string, results: StepResult[], seconds: number, today = dayKey()): Progress {
  const acc = scoreResults(results);
  const prev = p.lessons[lessonId];
  const xp = lessonXp(acc);
  const weak = { ...p.weak };
  for (const r of results) {
    if (!r.key) continue;
    if (!r.correct) weak[r.key] = (weak[r.key] ?? 0) + 1;
    else if (weak[r.key]) {
      weak[r.key] -= 1;
      if (weak[r.key] <= 0) delete weak[r.key];
    }
  }
  return addDay({
    ...p,
    xp: p.xp + xp,
    weak,
    lessons: { ...p.lessons, [lessonId]: { best: Math.max(prev?.best ?? 0, acc), times: (prev?.times ?? 0) + 1 } },
  }, today, xp, seconds);
}

export const PRACTICE_XP = 10;
/** Practice updates weak spots, XP and the daily log, but never lesson completion. */
export function completePractice(p: Progress, results: StepResult[], seconds: number, today = dayKey()): Progress {
  const weak = { ...p.weak };
  for (const r of results) {
    if (!r.key) continue;
    if (!r.correct) weak[r.key] = (weak[r.key] ?? 0) + 1;
    else if (weak[r.key]) {
      weak[r.key] -= 1;
      if (weak[r.key] <= 0) delete weak[r.key];
    }
  }
  return addDay({ ...p, weak, xp: p.xp + PRACTICE_XP }, today, PRACTICE_XP, seconds);
}

export function completeTest(p: Progress, stageId: string, results: StepResult[], seconds: number, today = dayKey()) {
  const score = scoreResults(results);
  const passed = score >= PASS_MARK;
  const prev = p.tests[stageId];
  const xp = passed && !prev?.passed ? TEST_XP : 5;
  const next = addDay({
    ...p,
    xp: p.xp + xp,
    tests: {
      ...p.tests,
      [stageId]: { best: Math.max(prev?.best ?? 0, score), passed: passed || !!prev?.passed, attempts: (prev?.attempts ?? 0) + 1 },
    },
  }, today, xp, seconds);
  return { progress: next, score, passed, weak: weakUnits(results) };
}

function addDay(p: Progress, today: string, xp: number, seconds: number): Progress {
  const d = p.days[today] ?? { xp: 0, seconds: 0 };
  return { ...p, days: { ...p.days, [today]: { xp: d.xp + xp, seconds: d.seconds + seconds } } };
}

// ---------- Practice records ----------
/** Keep at most this many results per exercise. */
export const LOG_KEEP = 60;
export function logResult(p: Progress, id: string, v: number, today = dayKey()): Progress {
  const list = [...(p.logs[id] ?? []), { d: today, v }].slice(-LOG_KEEP);
  return { ...p, logs: { ...p.logs, [id]: list } };
}
export const bestResult = (p: Progress, id: string) => Math.max(0, ...(p.logs[id] ?? []).map((r) => r.v));
export function setChecks(p: Progress, key: string, items: number[]): Progress {
  return { ...p, checks: { ...p.checks, [key]: [...new Set(items)].sort((a, b) => a - b) } };
}
/** Time spent in a practice timer counts toward the daily goal, without XP. */
export function addPracticeTime(p: Progress, seconds: number, today = dayKey()): Progress {
  return addDay(p, today, 0, seconds);
}

// ---------- Streaks ----------
export function streak(p: Progress, today = new Date()): number {
  let n = 0;
  const d = new Date(today);
  // Today not practised yet doesn't break the streak.
  if (!p.days[dayKey(d)]?.xp) d.setDate(d.getDate() - 1);
  while (p.days[dayKey(d)]?.xp) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function todayMinutes(p: Progress, today = dayKey()) {
  return Math.round((p.days[today]?.seconds ?? 0) / 60);
}
