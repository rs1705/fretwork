import { useEffect } from 'preact/hooks';
import type { Sound, Visual as V } from '../content/types';
import { playChord, playNote, playSequence } from '../audio/engine';
import { ChordDiagram } from './ChordDiagram';
import { Fretboard } from './Fretboard';
import { GuitarDiagram, HandDiagram, Tab } from './Diagrams';
import { Speaker } from './Icons';

export function Visual({ v }: { v: V }) {
  switch (v.kind) {
    case 'chord': return <div class="visual-wrap"><ChordDiagram chord={v.chord} /></div>;
    case 'chords': return <div class="visual-wrap">{v.chords.map((c) => <ChordDiagram key={c} chord={c} size={v.chords.length > 3 ? 100 : 130} />)}</div>;
    case 'fretboard': return <Fretboard marks={v.marks} frets={v.frets} label={v.label} roots={v.roots} />;
    case 'tab': return <Tab notes={v.notes} />;
    case 'guitar': return <GuitarDiagram highlight={v.highlight} />;
    case 'hand': return <HandDiagram />;
  }
}

export function play(s: Sound) {
  if (s.chord) playChord(s.midi);
  else if (s.seq || s.midi.length > 1) playSequence(s.midi, 100);
  else playNote(s.midi[0]);
}

export function ListenButton({ sound, auto = false, label = 'Play sound' }: { sound: Sound; auto?: boolean; label?: string }) {
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => play(sound), 350);
    return () => clearTimeout(t);
  }, [sound]);
  return (
    <button class="listen" type="button" onClick={() => play(sound)}>
      <Speaker /> {label}
    </button>
  );
}
