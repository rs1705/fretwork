import { describe, it, expect } from 'vitest';
import { detectPitch, centsOff } from '../src/audio/pitch';
import { chromaFromSpectrum, matchChord } from '../src/audio/chord';
import { scoreTaps, patternTimes } from '../src/audio/rhythm';
import { CHORDS, chordMidi, midiToFreq, STANDARD_TUNING } from '../src/content/theory';

const SR = 44100;

/** Guitar-ish tone: fundamental plus decaying harmonics. */
function tone(freqs: number[], n = 4096, harmonics = [1, 0.6, 0.35, 0.2, 0.1]) {
  const buf = new Float32Array(n);
  for (const f of freqs)
    harmonics.forEach((amp, h) => {
      for (let i = 0; i < n; i++) buf[i] += (amp * Math.sin((2 * Math.PI * f * (h + 1) * i) / SR)) / freqs.length;
    });
  return buf;
}

/** Naive DFT magnitude spectrum (fine for tests). */
function spectrum(buf: Float32Array, fftSize: number) {
  const half = fftSize / 2;
  const mags = new Float32Array(half);
  for (let k = 0; k < half; k++) {
    let re = 0, im = 0;
    for (let i = 0; i < fftSize; i++) {
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (fftSize - 1));
      re += buf[i] * w * Math.cos((2 * Math.PI * k * i) / fftSize);
      im -= buf[i] * w * Math.sin((2 * Math.PI * k * i) / fftSize);
    }
    mags[k] = Math.hypot(re, im);
  }
  return mags;
}

describe('detectPitch', () => {
  it('finds each open string within 5 cents', () => {
    for (const m of STANDARD_TUNING) {
      const r = detectPitch(tone([midiToFreq(m)]), SR);
      expect(r).not.toBeNull();
      expect(Math.abs(centsOff(r!.freq, m))).toBeLessThan(5);
    }
  });
  it('handles high notes up to the 17th fret of the high e', () => {
    const m = 64 + 17;
    const r = detectPitch(tone([midiToFreq(m)]), SR);
    expect(Math.abs(centsOff(r!.freq, m))).toBeLessThan(5);
  });
  it('returns null for silence', () => {
    expect(detectPitch(new Float32Array(4096), SR)).toBeNull();
  });
  it('reports a slightly flat string as flat', () => {
    const r = detectPitch(tone([midiToFreq(45) * Math.pow(2, -20 / 1200)]), SR);
    expect(centsOff(r!.freq, 45)).toBeCloseTo(-20, 0);
  });
});

describe('matchChord', () => {
  const fft = 8192;
  const chromaOf = (name: string) =>
    chromaFromSpectrum(spectrum(tone(chordMidi(CHORDS[name]).map(midiToFreq), fft), fft), SR, fft);

  it.each(['Em', 'Am', 'C', 'G', 'D', 'E', 'A'])('recognises %s', (name) => {
    expect(matchChord(chromaOf(name), CHORDS[name].tones).ok).toBe(true);
  });
  it('rejects a different chord', () => {
    expect(matchChord(chromaOf('D'), CHORDS.Em.tones).ok).toBe(false);
    expect(matchChord(chromaOf('C'), CHORDS.A.tones).ok).toBe(false);
  });
});

describe('scoreTaps', () => {
  const beats = patternTimes(0, 60, [0, 1, 2, 3], 1);
  it('scores perfect taps as 100%', () => {
    expect(scoreTaps(beats, beats).accuracy).toBe(1);
  });
  it('counts taps inside tolerance and reports offsets', () => {
    const r = scoreTaps([50, 1000, 2300, 3000], beats, 130);
    expect(r.hits).toBe(3);
    expect(r.offsets[0]).toBe(50);
  });
  it('does not let one tap satisfy two beats', () => {
    expect(scoreTaps([500], [450, 550], 130).hits).toBe(1);
  });
});
