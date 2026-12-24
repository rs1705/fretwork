import { describe, it, expect } from 'vitest';
import {
  emptyProgress, lessonStatus, currentLesson, testStatus, stageUnlocked, completeLesson, completeTest,
  scoreResults, streak, dayKey, weakUnits, type Progress,
} from '../src/state/progress';
import { ALL_LESSONS, STAGES } from '../src/content';

const finishStage = (p: Progress, stageIdx: number) => {
  for (const r of ALL_LESSONS.filter((r) => r.stage === STAGES[stageIdx])) p = completeLesson(p, r.lesson.id, [{ correct: true }], 60);
  return p;
};

describe('unlocking', () => {
  it('starts with only the first lesson available', () => {
    const p = emptyProgress();
    expect(lessonStatus(p, ALL_LESSONS[0])).toBe('current');
    expect(lessonStatus(p, ALL_LESSONS[1])).toBe('locked');
    expect(stageUnlocked(p, STAGES[1])).toBe(false);
  });
  it('opens the next lesson after finishing one', () => {
    const p = completeLesson(emptyProgress(), ALL_LESSONS[0].lesson.id, [{ correct: true }], 60);
    expect(lessonStatus(p, ALL_LESSONS[0])).toBe('done');
    expect(lessonStatus(p, ALL_LESSONS[1])).toBe('current');
  });
  it('keeps the next stage locked until its checkpoint is passed', () => {
    let p = finishStage(emptyProgress(), 0);
    expect(testStatus(p, STAGES[0])).toBe('ready');
    const firstInter = ALL_LESSONS.find((r) => r.stage === STAGES[1])!;
    expect(lessonStatus(p, firstInter)).toBe('locked');
    p = completeTest(p, 'basics', Array(10).fill({ correct: true }), 300).progress;
    expect(lessonStatus(p, firstInter)).toBe('current');
  });
  it('lets learners test out early and opens all lessons of a passed stage', () => {
    const p0 = emptyProgress();
    expect(testStatus(p0, STAGES[0])).toBe('early');
    const p = completeTest(p0, 'basics', Array(10).fill({ correct: true }), 300).progress;
    expect(lessonStatus(p, ALL_LESSONS[3])).toBe('open');
    expect(currentLesson(p)!.stage.id).toBe('intermediate');
  });
});

describe('test scoring', () => {
  it('passes at 80%', () => {
    const r = completeTest(emptyProgress(), 'basics', [...Array(8).fill({ correct: true }), ...Array(2).fill({ correct: false })], 1);
    expect(r.score).toBeCloseTo(0.8);
    expect(r.passed).toBe(true);
  });
  it('fails below 80% and keeps the stage locked', () => {
    const r = completeTest(emptyProgress(), 'basics', [...Array(7).fill({ correct: true }), ...Array(3).fill({ correct: false })], 1);
    expect(r.passed).toBe(false);
    expect(stageUnlocked(r.progress, STAGES[1])).toBe(false);
  });
  it('counts manual "I played it" as half, so it cannot carry a test alone', () => {
    expect(scoreResults(Array(10).fill({ correct: true, manual: true }))).toBe(0.5);
  });
  it('reports weak units worst first', () => {
    expect(weakUnits([
      { correct: false, ref: 'a' }, { correct: true, manual: true, ref: 'b' }, { correct: false, ref: 'a' }, { correct: true, ref: 'c' },
    ])).toEqual(['a', 'b']);
  });
});

describe('streaks and weak spots', () => {
  it('counts consecutive practice days, allowing today to be pending', () => {
    const today = new Date(2026, 11, 12);
    const d = (n: number) => dayKey(new Date(2026, 11, 12 - n));
    const p = { ...emptyProgress(), days: { [d(1)]: { xp: 10, seconds: 60 }, [d(2)]: { xp: 5, seconds: 60 }, [d(4)]: { xp: 5, seconds: 1 } } };
    expect(streak(p, today)).toBe(2);
    expect(streak({ ...p, days: { ...p.days, [d(0)]: { xp: 1, seconds: 1 } } }, today)).toBe(3);
  });
  it('tracks missed steps and clears them when answered right later', () => {
    let p = completeLesson(emptyProgress(), 'x', [{ correct: false, key: 'x#2' }], 1);
    expect(p.weak['x#2']).toBe(1);
    p = completeLesson(p, 'x', [{ correct: true, key: 'x#2' }], 1);
    expect(p.weak['x#2']).toBeUndefined();
  });
});

describe('practice', () => {
  it('adds XP and clears weak spots without marking lessons done', async () => {
    const { completePractice } = await import('../src/state/progress');
    const p0 = { ...emptyProgress(), weak: { 'b-parts#1': 1 } };
    const p = completePractice(p0, [{ correct: true, key: 'b-parts#1' }], 30, '2026-12-12');
    expect(p.weak['b-parts#1']).toBeUndefined();
    expect(p.xp).toBe(10);
    expect(Object.keys(p.lessons)).toHaveLength(0);
    expect(p.days['2026-12-12'].seconds).toBe(30);
  });
});

describe('practice records and move-on checklists', () => {
  it('logs results per exercise and reports the best', async () => {
    const { emptyProgress, logResult, bestResult, LOG_KEEP } = await import('../src/state/progress');
    let p = emptyProgress();
    p = logResult(p, 'omc-a-d', 18, '2026-01-01');
    p = logResult(p, 'omc-a-d', 25, '2026-01-02');
    p = logResult(p, 'omc-a-d', 22, '2026-01-03');
    expect(p.logs['omc-a-d'].map((r) => r.v)).toEqual([18, 25, 22]);
    expect(bestResult(p, 'omc-a-d')).toBe(25);
    expect(bestResult(p, 'nothing')).toBe(0);
    for (let i = 0; i < LOG_KEEP + 5; i++) p = logResult(p, 'x', i);
    expect(p.logs.x.length).toBe(LOG_KEEP);
  });
  it('stores ticked checklist items without duplicates', async () => {
    const { emptyProgress, setChecks } = await import('../src/state/progress');
    const p = setChecks(emptyProgress(), 'b-em#7', [2, 0, 2]);
    expect(p.checks['b-em#7']).toEqual([0, 2]);
  });
  it('counts practice-timer time toward the day without awarding XP', async () => {
    const { emptyProgress, addPracticeTime } = await import('../src/state/progress');
    const p = addPracticeTime(emptyProgress(), 90, '2026-01-01');
    expect(p.days['2026-01-01']).toEqual({ xp: 0, seconds: 90 });
    expect(p.xp).toBe(0);
  });
});
