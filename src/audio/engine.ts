// Web Audio runtime: synth, UI sounds, metronome, microphone.
import { midiToFreq } from '../content/theory';
import { detectPitch, rms, type PitchResult } from './pitch';
import { chromaFromSpectrum, dbToMags } from './chord';

let ctx: AudioContext | null = null;
let muted = false;
export const setMuted = (m: boolean) => { muted = m; };

export function audio(): AudioContext {
  if (!ctx) ctx = new AudioContext({ latencyHint: 'interactive' });
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// ---------- Plucked string (Karplus–Strong, rendered to a buffer) ----------
const pluckCache = new Map<number, AudioBuffer>();
function pluckBuffer(midi: number): AudioBuffer {
  const c = audio();
  const hit = pluckCache.get(midi);
  if (hit) return hit;
  const freq = midiToFreq(midi);
  const len = Math.floor(c.sampleRate * 2.2);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const out = buf.getChannelData(0);
  const period = Math.round(c.sampleRate / freq);
  const ring = new Float32Array(period);
  for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
  // Low-pass the excitation for a rounder, pickup-like attack.
  for (let i = 1; i < period; i++) ring[i] = 0.6 * ring[i] + 0.4 * ring[i - 1];
  const decay = 0.996 - Math.max(0, midi - 50) * 0.00008;
  let idx = 0;
  for (let i = 0; i < len; i++) {
    const next = (idx + 1) % period;
    const v = ring[idx];
    ring[idx] = decay * 0.5 * (ring[idx] + ring[next]);
    out[i] = v;
    idx = next;
  }
  pluckCache.set(midi, buf);
  return buf;
}

function voice(midi: number, when: number, gain = 0.5, length = 1.8) {
  const c = audio();
  const src = c.createBufferSource();
  src.buffer = pluckBuffer(midi);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + length);
  // Gentle amp-like warmth.
  const tone = c.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3800;
  src.connect(tone).connect(g).connect(c.destination);
  src.start(when);
  src.stop(when + length + 0.05);
}

export function playNote(midi: number) {
  if (muted) return;
  voice(midi, audio().currentTime + 0.01, 0.6);
}

/** Strum notes low→high (or high→low when `up`). */
export function playChord(midis: number[], up = false) {
  if (muted) return;
  const t = audio().currentTime + 0.01;
  const order = up ? [...midis].reverse() : midis;
  order.forEach((m, i) => voice(m, t + i * 0.022, 0.32, 2.2));
}

export function playSequence(midis: number[], bpm = 90) {
  if (muted) return;
  const t = audio().currentTime + 0.05;
  const step = 60 / bpm / 2;
  midis.forEach((m, i) => voice(m, t + i * step, 0.5, 0.9));
}

// ---------- UI feedback ----------
function blip(freq: number, when: number, dur: number, type: OscillatorType, gain: number) {
  const c = audio();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, when);
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g).connect(c.destination);
  o.start(when);
  o.stop(when + dur + 0.02);
}
export function sfx(kind: 'correct' | 'wrong' | 'complete' | 'tap') {
  if (muted) return;
  const t = audio().currentTime + 0.005;
  if (kind === 'correct') { voice(76, t, 0.3, 0.6); voice(83, t + 0.08, 0.3, 0.8); }
  else if (kind === 'wrong') { blip(146, t, 0.18, 'triangle', 0.25); blip(110, t + 0.09, 0.22, 'triangle', 0.22); }
  else if (kind === 'complete') [64, 68, 71, 76].forEach((m, i) => voice(m, t + i * 0.09, 0.35, 1.4));
  else blip(1200, t, 0.03, 'square', 0.04);
}

// ---------- Metronome (look-ahead scheduler) ----------
export class Metronome {
  bpm = 80;
  beatsPerBar = 4;
  onBeat?: (beat: number, timeMs: number) => void;
  private timer = 0;
  private nextTime = 0;
  private beat = 0;
  running = false;

  start(bpm = this.bpm, firstBeatDelay = 0.1) {
    this.bpm = bpm;
    const c = audio();
    this.stop();
    this.running = true;
    this.beat = 0;
    this.nextTime = c.currentTime + firstBeatDelay;
    const tick = () => {
      while (this.nextTime < c.currentTime + 0.12) {
        const accent = this.beat % this.beatsPerBar === 0;
        if (!muted) blip(accent ? 1760 : 1175, this.nextTime, 0.04, 'square', accent ? 0.12 : 0.07);
        const b = this.beat;
        const when = this.nextTime;
        const delayMs = Math.max(0, (when - c.currentTime) * 1000);
        window.setTimeout(() => this.onBeat?.(b, ctxTimeToPerf(when)), delayMs);
        this.beat++;
        this.nextTime += 60 / this.bpm;
      }
      this.timer = window.setTimeout(tick, 25);
    };
    tick();
    return ctxTimeToPerf(c.currentTime + firstBeatDelay);
  }
  stop() {
    window.clearTimeout(this.timer);
    this.running = false;
  }
}

/** Map an AudioContext time to performance.now() milliseconds. */
export function ctxTimeToPerf(t: number): number {
  const c = audio();
  return performance.now() + (t - c.currentTime) * 1000;
}

// ---------- Microphone ----------
export type MicFrame = { pitch: PitchResult | null; level: number; chroma: number[] };

export class Mic {
  private stream?: MediaStream;
  private analyser?: AnalyserNode;
  private raf = 0;
  private time = new Float32Array(4096);
  private freq = new Float32Array(4096);
  /** Ambient noise RMS measured by calibrate(). */
  noiseFloor = 0.004;

  static supported() {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  async open() {
    const c = audio();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const src = c.createMediaStreamSource(this.stream);
    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 8192;
    this.analyser.smoothingTimeConstant = 0.6;
    this.time = new Float32Array(this.analyser.fftSize);
    this.freq = new Float32Array(this.analyser.frequencyBinCount);
    src.connect(this.analyser);
  }

  read(): MicFrame {
    const a = this.analyser!;
    a.getFloatTimeDomainData(this.time);
    a.getFloatFrequencyData(this.freq);
    const level = rms(this.time);
    const gate = Math.max(0.008, this.noiseFloor * 2.5);
    const pitch = level > gate ? detectPitch(this.time, audio().sampleRate, { minRms: gate }) : null;
    const chroma = level > gate ? chromaFromSpectrum(dbToMags(this.freq), audio().sampleRate, a.fftSize) : new Array(12).fill(0);
    return { pitch, level, chroma };
  }

  /** Listen to the room for ~1s to set the noise gate. */
  async calibrate(): Promise<number> {
    const samples: number[] = [];
    const end = performance.now() + 1000;
    while (performance.now() < end) {
      this.analyser!.getFloatTimeDomainData(this.time);
      samples.push(rms(this.time));
      await new Promise((r) => setTimeout(r, 50));
    }
    samples.sort((a, b) => a - b);
    this.noiseFloor = samples[Math.floor(samples.length * 0.8)] ?? 0.004;
    return this.noiseFloor;
  }

  private listeners = new Set<(f: MicFrame) => void>();

  /** Subscribe to analysed frames (~60/s). Returns an unsubscribe function. */
  listen(cb: (f: MicFrame) => void): () => void {
    this.listeners.add(cb);
    if (this.listeners.size === 1) {
      const loop = () => {
        if (!this.listeners.size) return;
        const f = this.read();
        this.listeners.forEach((l) => l(f));
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    }
    return () => {
      this.listeners.delete(cb);
      if (!this.listeners.size) cancelAnimationFrame(this.raf);
    };
  }

  close() {
    this.listeners.clear();
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = undefined;
  }
}
