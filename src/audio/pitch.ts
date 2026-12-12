// YIN monophonic pitch detection (de Cheveigné & Kawahara, 2002).

export interface PitchResult {
  freq: number;
  /** 0..1, higher is more certain. */
  clarity: number;
}

export function rms(buf: Float32Array): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

/**
 * Detect the fundamental frequency of `buf`. Returns null for silence or noise.
 * Range is tuned for guitar: ~70 Hz (below low E) to ~1400 Hz.
 */
export function detectPitch(
  buf: Float32Array,
  sampleRate: number,
  opts: { threshold?: number; minFreq?: number; maxFreq?: number; minRms?: number } = {},
): PitchResult | null {
  const { threshold = 0.12, minFreq = 70, maxFreq = 1400, minRms = 0.01 } = opts;
  if (rms(buf) < minRms) return null;

  const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(buf.length / 2));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const W = buf.length - maxTau;
  const d = new Float32Array(maxTau + 1);

  // Difference function.
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) {
      const delta = buf[i] - buf[i + tau];
      sum += delta * delta;
    }
    d[tau] = sum;
  }
  // Cumulative mean normalised difference.
  d[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    running += d[tau];
    d[tau] = running === 0 ? 1 : (d[tau] * tau) / running;
  }
  // Absolute threshold: first dip below threshold, then walk to its local minimum.
  let tauEst = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (d[tau] < threshold) {
      while (tau + 1 <= maxTau && d[tau + 1] < d[tau]) tau++;
      tauEst = tau;
      break;
    }
  }
  if (tauEst < 0) return null;

  // Parabolic interpolation for sub-sample accuracy.
  let better = tauEst;
  if (tauEst > 1 && tauEst < maxTau) {
    const a = d[tauEst - 1], b = d[tauEst], c = d[tauEst + 1];
    const denom = a + c - 2 * b;
    if (denom !== 0) better = tauEst + (a - c) / (2 * denom);
  }
  return { freq: sampleRate / better, clarity: 1 - d[tauEst] };
}

/** Cents between a frequency and a target MIDI note. */
export function centsOff(freq: number, targetMidi: number): number {
  const target = 440 * Math.pow(2, (targetMidi - 69) / 12);
  return 1200 * Math.log2(freq / target);
}
