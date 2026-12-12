import { useEffect, useState } from 'preact/hooks';
import { Mic } from './engine';

export type MicState = 'off' | 'asking' | 'on' | 'denied' | 'unsupported';

let mic: Mic | null = null;
let state: MicState = Mic.supported() ? 'off' : 'unsupported';
const subs = new Set<(s: MicState) => void>();
const set = (s: MicState) => { state = s; subs.forEach((f) => f(s)); };

export async function enableMic(): Promise<Mic | null> {
  if (mic && state === 'on') return mic;
  if (state === 'unsupported') return null;
  set('asking');
  try {
    mic = new Mic();
    await mic.open();
    set('on');
    void mic.calibrate();
    return mic;
  } catch {
    mic = null;
    set('denied');
    return null;
  }
}

export const getMic = () => (state === 'on' ? mic : null);

export function useMic(): [MicState, Mic | null] {
  const [s, setS] = useState(state);
  useEffect(() => { subs.add(setS); setS(state); return () => { subs.delete(setS); }; }, []);
  return [s, s === 'on' ? mic : null];
}
