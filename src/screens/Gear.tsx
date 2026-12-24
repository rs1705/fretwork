import { useState } from 'preact/hooks';
import { GuitarDefs, Humbucker, MODELS, SinglePickup } from '../components/guitar/Guitars';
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
            <svg viewBox="-70 -42 140 84" role="img" aria-label="Single-coil pickup: a narrow cover with one row of six magnet pole pieces, screwed down at each end.">
              <GuitarDefs id="pu1" m={MODELS.s} />
              <rect x="-70" y="-42" width="140" height="84" rx="10" fill="#f6f2e8" />
              <SinglePickup id="pu1" y={0} />
              <text x="0" y="-20" text-anchor="middle" font-size="7.5" fill="#4b5375">one row of six pole pieces</text>
            </svg>
            <figcaption><strong>Single coil</strong><br />One coil of wire. Bright and glassy, with a little hum.</figcaption>
          </figure>
          <figure>
            <svg viewBox="-70 -42 140 84" role="img" aria-label="Humbucker pickup: a wide metal cover with two rows of six pole pieces, one for each coil.">
              <GuitarDefs id="pu2" m={MODELS.single} />
              <rect x="-70" y="-42" width="140" height="84" rx="10" fill="#26150d" />
              <Humbucker id="pu2" y={0} />
              <text x="0" y="-32" text-anchor="middle" font-size="7.5" fill="#e9dcc0">two coils, two rows of poles</text>
            </svg>
            <figcaption><strong>Humbucker</strong><br />Two coils wired to cancel hum. Thicker, warmer and louder.</figcaption>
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
