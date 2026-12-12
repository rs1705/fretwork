// Timing scoring for tap-along / strum-along exercises.

export interface RhythmScore {
  /** Fraction of target beats hit within tolerance, 0..1. */
  accuracy: number;
  hits: number;
  /** Signed offsets (ms) for hit beats; negative = early. */
  offsets: number[];
  extra: number;
}

/**
 * Match each target beat to the nearest unused tap within `toleranceMs`.
 * All times in milliseconds on the same clock.
 */
export function scoreTaps(taps: number[], beats: number[], toleranceMs = 130): RhythmScore {
  const used = new Set<number>();
  const offsets: number[] = [];
  for (const b of beats) {
    let best = -1;
    let bestDist = Infinity;
    taps.forEach((t, i) => {
      if (used.has(i)) return;
      const dist = Math.abs(t - b);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    if (best >= 0 && bestDist <= toleranceMs) {
      used.add(best);
      offsets.push(taps[best] - b);
    }
  }
  return {
    accuracy: beats.length ? offsets.length / beats.length : 0,
    hits: offsets.length,
    offsets,
    extra: taps.length - used.size,
  };
}

/** Beat times (ms) for a pattern. `pattern` is a list of beat offsets inside one bar, in beats. */
export function patternTimes(startMs: number, bpm: number, pattern: number[], bars: number, beatsPerBar = 4): number[] {
  const beatMs = 60000 / bpm;
  const out: number[] = [];
  for (let bar = 0; bar < bars; bar++) for (const p of pattern) out.push(startMs + (bar * beatsPerBar + p) * beatMs);
  return out;
}
