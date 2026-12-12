// Chord recognition from a magnitude spectrum via a 12-bin chromagram.

/**
 * Build a normalised chroma vector (sums to 1) from linear magnitudes.
 * `mags[k]` is the magnitude of bin k where bin frequency = k * sampleRate / fftSize.
 */
export function chromaFromSpectrum(mags: Float32Array, sampleRate: number, fftSize: number): number[] {
  const chroma = new Array(12).fill(0);
  const binHz = sampleRate / fftSize;
  const lo = Math.ceil(75 / binHz);
  const hi = Math.min(mags.length - 1, Math.floor(1600 / binHz));
  for (let k = lo; k <= hi; k++) {
    const m = mags[k];
    if (m <= 0) continue;
    const midi = 69 + 12 * Math.log2((k * binHz) / 440);
    const pc = ((Math.round(midi) % 12) + 12) % 12;
    // Down-weight bins that sit between semitones (noise, leakage).
    const dev = Math.abs(midi - Math.round(midi));
    chroma[pc] += (m * m) * (1 - dev);
  }
  const total = chroma.reduce((a, b) => a + b, 0);
  return total > 0 ? chroma.map((c) => c / total) : chroma;
}

/** Convert analyser dB data to linear magnitudes. */
export function dbToMags(db: Float32Array): Float32Array {
  const out = new Float32Array(db.length);
  for (let i = 0; i < db.length; i++) out[i] = db[i] === -Infinity ? 0 : Math.pow(10, db[i] / 20);
  return out;
}

export interface ChordMatch {
  /** Share of energy inside the chord's pitch classes, 0..1. */
  coverage: number;
  /** Pitch classes of the chord that are clearly present. */
  present: number[];
  ok: boolean;
}

/**
 * Does the chroma look like the chord? Requires most energy inside chord tones and
 * every chord tone audible. Guitar overtones (the 5th) naturally boost coverage, so
 * the bar sits fairly high.
 */
export function matchChord(chroma: number[], tones: number[], opts: { minCoverage?: number; minTone?: number } = {}): ChordMatch {
  const { minCoverage = 0.7, minTone = 0.06 } = opts;
  const coverage = tones.reduce((a, pc) => a + chroma[pc], 0);
  const present = tones.filter((pc) => chroma[pc] >= minTone);
  return { coverage, present, ok: coverage >= minCoverage && present.length === tones.length };
}
