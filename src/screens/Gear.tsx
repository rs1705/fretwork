import { useState } from 'preact/hooks';
import { AMP_PRESETS, GEAR, type GearItem } from '../content/gear';
import { AmpFace } from '../components/Amp';

export function GearGuide() {
  const [presetId, setPresetId] = useState(AMP_PRESETS[0].id);
  const preset = AMP_PRESETS.find((p) => p.id === presetId)!;
  const [knobs, setKnobs] = useState(preset.knobs);
  const choose = (id: string) => { setPresetId(id); setKnobs(AMP_PRESETS.find((p) => p.id === id)!.knobs); };
  const tweaked = JSON.stringify(knobs) !== JSON.stringify(preset.knobs);

  return (
    <div style={{ display: 'grid', gap: '22px', paddingTop: '22px' }}>
      <div>
        <h1>Gear guide</h1>
        <p class="muted" style={{ margin: '8px 0 0' }}>What each piece of kit does, when you need it, and how to set it up.</p>
      </div>

      <a class="finder-card slim" href="#/style">
        <div>
          <h3>Not sure what to buy?</h3>
          <p>Take the one-minute style quiz for a guitar and amp matched to your favourite music.</p>
        </div>
        <span class="btn amber small">Find my style</span>
      </a>

      <section aria-labelledby="amp-h" style={{ display: 'grid', gap: '14px' }}>
        <h2 id="amp-h">Amp settings by style</h2>
        <div class="preset-row" role="tablist" aria-label="Amp presets">
          {AMP_PRESETS.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={p.id === presetId}
              class={`preset ${p.id === presetId ? 'on' : ''}`} onClick={() => choose(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
        <AmpFace knobs={knobs} onChange={setKnobs} name={preset.name} />
        <div class="panel preset-info">
          <p style={{ margin: 0 }}><strong>For:</strong> {preset.forWhat}</p>
          <p style={{ margin: 0 }}><strong>Pickup:</strong> {preset.pickup}</p>
          <div class="chips">{preset.fx.map((f) => <span key={f} class="chip-static">{f}</span>)}</div>
          <p class="muted" style={{ margin: 0 }}>{preset.note}</p>
          <p class="muted" style={{ margin: 0, fontSize: '14px' }}>
            {tweaked ? <>You’ve tweaked this. <button class="link" type="button" onClick={() => setKnobs(preset.knobs)}>Reset to preset</button></> : 'Drag a knob up or down (or use arrow keys) to experiment. Amps differ — treat these as a starting point.'}
          </p>
        </div>
      </section>

      <section aria-labelledby="coil-h" style={{ display: 'grid', gap: '14px' }}>
        <h2 id="coil-h">Single coil vs humbucker</h2>
        <div class="coils">
          <figure>
            <svg viewBox="0 0 160 90" role="img" aria-label="Single-coil pickup: one row of six pole pieces">
              <rect x="10" y="28" width="140" height="34" rx="17" fill="var(--card)" stroke="var(--ink)" stroke-width="3" />
              {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={30 + i * 20} cy="45" r="6" fill="var(--nickel)" stroke="var(--ink)" stroke-width="2" />)}
            </svg>
            <figcaption><strong>Single coil</strong><br />One coil. Bright and glassy, a little hum.</figcaption>
          </figure>
          <figure>
            <svg viewBox="0 0 160 90" role="img" aria-label="Humbucker: two coils side by side">
              <rect x="10" y="12" width="140" height="66" rx="8" fill="var(--ink)" />
              {[0, 1].map((r) => [0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={`${r}${i}`} cx={30 + i * 20} cy={30 + r * 30} r="6" fill={r ? 'var(--amber)' : 'var(--nickel)'} />
              )))}
            </svg>
            <figcaption><strong>Humbucker</strong><br />Two coils cancel hum. Thicker and louder.</figcaption>
          </figure>
        </div>
      </section>

      {GEAR.map((sec) => (
        <section key={sec.id} aria-labelledby={`g-${sec.id}`} style={{ display: 'grid', gap: '12px' }}>
          <div>
            <h2 id={`g-${sec.id}`}>{sec.title}</h2>
            <p class="muted" style={{ margin: '6px 0 0' }}>{sec.intro}</p>
          </div>
          {sec.items.map((it) => <GearCard key={it.id} it={it} />)}
        </section>
      ))}
    </div>
  );
}

function GearCard({ it }: { it: GearItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div class={`gear-card ${open ? 'open' : ''}`}>
      <button type="button" class="gear-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <strong>{it.name}</strong>
          <span class="muted">{it.what}</span>
        </span>
        <span class="gear-toggle" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="16" height="16"><path d={open ? 'M3 8h10' : 'M3 8h10M8 3v10'} stroke="currentColor" stroke-width="2.6" stroke-linecap="round" /></svg>
        </span>
      </button>
      {open && (
        <div class="gear-body">
          <h4>What it’s for</h4>
          <ul>{it.uses.map((u) => <li key={u}>{u}</li>)}</ul>
          <h4>Tip</h4>
          <p>{it.tip}</p>
          {it.pick && (<><h4>Start with</h4><p>{it.pick}</p></>)}
        </div>
      )}
    </div>
  );
}
