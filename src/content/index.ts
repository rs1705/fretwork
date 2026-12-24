import { basics } from './basics';
import { intermediate } from './intermediate';
import { advanced } from './advanced';
import type { Lesson, Stage, Unit } from './types';

export const STAGES: Stage[] = [basics, intermediate, advanced];

export interface LessonRef { stage: Stage; unit: Unit; lesson: Lesson; index: number }

/** Every lesson in path order. */
export const ALL_LESSONS: LessonRef[] = STAGES.flatMap((stage) =>
  stage.units.flatMap((unit) => unit.lessons.map((lesson) => ({ stage, unit, lesson, index: 0 }))),
).map((r, index) => ({ ...r, index }));

export const findLesson = (id: string) => ALL_LESSONS.find((r) => r.lesson.id === id);
export const findStage = (id: string) => STAGES.find((s) => s.id === id);
export const findUnit = (id: string) => STAGES.flatMap((s) => s.units).find((u) => u.id === id);

import { GENRES, findGenreLesson } from './genres';
import type { Paint } from './types';

/** Any playable lesson — main path or genre track — with where to go next. */
export interface AnyLesson { lesson: Lesson; paint: Paint; nextId?: string; home: string; homeLabel: string }
export function findAnyLesson(id: string): AnyLesson | undefined {
  const main = findLesson(id);
  if (main) {
    const next = ALL_LESSONS[main.index + 1];
    return {
      lesson: main.lesson, paint: main.stage.paint,
      nextId: next && next.stage === main.stage ? next.lesson.id : undefined, home: '/', homeLabel: 'Back to the course',
    };
  }
  const g = findGenreLesson(id);
  if (g) {
    return {
      lesson: g.lesson, paint: g.genre.paint, nextId: g.genre.lessons[g.index + 1]?.id,
      home: `/genre/${g.genre.id}`, homeLabel: `Back to ${g.genre.title}`,
    };
  }
}
/** Every lesson including genre tracks, for practice review. */
export const EVERY_LESSON: Lesson[] = [...ALL_LESSONS.map((r) => r.lesson), ...GENRES.flatMap((g) => g.lessons)];
