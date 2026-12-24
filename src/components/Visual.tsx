import { useEffect } from 'preact/hooks';
import type { Sound, Visual as V } from '../content/types';
import { playChord, playNote, playSequence } from '../audio/engine';
import { ChordDiagram } from './ChordDiagram';
import { Fretboard } from './Fretboard';
import { HandDiagram, PickGrip, Posture, POSTURE_LEGEND, StrumPattern, Tab, TuningHead } from './Diagrams';
import { Anatomy, AnatomyLegend } from './guitar/Anatomy';
import { Guitar } from './guitar/Guitars';
import { AmpFace } from './Amp';
import { AMP_PRESETS } from '../content/gear';
import { Speaker } from './Icons';

export function Visual({ v }: { v: V }) {
  switch (v.kind) {
    case 'chord': return <div class="visual-wrap"><ChordDiagram chord={v.chord} /></div>;
    case 'chords': return <div class="visual-wrap chords">{v.chords.map((c) => <ChordDiagram key={c} chord={c} size={v.chords.length > 2 ? 130 : 160} />)}</div>;
    case 'fretboard': return <Fretboard marks={v.marks} frets={v.frets} label={v.label} roots={v.roots} muted={v.muted} strings={v.strings} />;
    case 'tab': return <Tab notes={v.notes} counts={v.counts} perBar={v.perBar} />;
    case 'guitar':
      return (
        <div class={`anatomy-wrap view-${v.view ?? 'full'}`}>
          <Anatomy labels={v.labels} highlight={v.highlight} view={v.view} id={`an-${v.view ?? 'full'}-${v.highlight ?? ''}`} />
          {v.labels && <AnatomyLegend labels={v.labels} view={v.view} />}
        </div>
      );
    case 'model': return <div class="model-wrap"><Guitar model={v.model} /></div>;
    case 'hand': return <div class="diagram-wrap narrow"><HandDiagram /></div>;
    case 'pick': return <div class="diagram-wrap"><PickGrip /></div>;
    case 'posture':
      return (
        <div class="diagram-wrap">
          <Posture />
          <ol class="legend">{POSTURE_LEGEND.map((t, i) => <li key={i}><span class="num" aria-hidden="true">{i + 1}</span><span>{t}</span></li>)}</ol>
        </div>
      );
    case 'tuning': return <div class="diagram-wrap narrow"><TuningHead /></div>;
    case 'strum': return <StrumPattern pattern={v.pattern} accents={v.accents} />;
    case 'amp': {
      const p = AMP_PRESETS.find((x) => x.id === v.preset) ?? AMP_PRESETS[0];
      return <div class="diagram-wrap"><AmpFace knobs={p.knobs} name={p.name} /></div>;
    }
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
