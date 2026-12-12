import { useEffect, useState } from 'preact/hooks';
import { emptyProgress, type Progress } from './progress';
import { setMuted } from '../audio/engine';

const KEY = 'fretwork.progress.v1';

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...emptyProgress(), ...JSON.parse(raw) };
  } catch { /* corrupted or unavailable storage: start fresh */ }
  return emptyProgress();
}

let state: Progress = load();
setMuted(!state.sound);
const subs = new Set<(p: Progress) => void>();

export const getProgress = () => state;
export function setProgress(next: Progress | ((p: Progress) => Progress)) {
  state = typeof next === 'function' ? next(state) : next;
  setMuted(!state.sound);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  subs.forEach((f) => f(state));
}
export function resetProgress() { setProgress(emptyProgress()); }

export function useProgress(): Progress {
  const [p, set] = useState(state);
  useEffect(() => { subs.add(set); set(state); return () => { subs.delete(set); }; }, []);
  return p;
}
