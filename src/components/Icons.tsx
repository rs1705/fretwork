import type { SVGAttributes } from 'preact';

type P = SVGAttributes<SVGSVGElement>;
const base = (p: P) => ({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' as const, 'stroke-linejoin': 'round' as const, 'aria-hidden': true, ...p });

export const PICK_PATH = 'M39 2C14 2 2 12 2 28c0 20 22 44 31 51 3.5 3 8.5 3 12 0 9-7 31-31 31-51C76 12 64 2 39 2z';

export const Flame = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor"><path d="M12 2c1 3.4 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1-4 2.3-5.3.2 1.6 1 2.7 2.2 3.3C10.3 8 11 5 12 2z" /><path d="M12 22a3 3 0 0 1-3-3c0-1.6 1.2-2.6 2-3.8.6 1.2 1.5 1.6 2.3 2.1.9.6 1.7 1.2 1.7 1.7a3 3 0 0 1-3 3z" fill="#fff" opacity=".55" /></svg>
);
export const Pick = (p: P) => (
  <svg {...base(p)} viewBox="0 0 78 84" stroke="none" fill="currentColor"><path d={PICK_PATH} /></svg>
);
export const Trail = (p: P) => (<svg {...base(p)}><circle cx="7" cy="5" r="2.5" /><circle cx="17" cy="12" r="2.5" /><circle cx="7" cy="19" r="2.5" /><path d="M9.3 6.2 14.7 10.8M14.7 13.2 9.3 17.8" /></svg>);
export const Loop = (p: P) => (<svg {...base(p)}><path d="M4 12a8 8 0 0 1 13.7-5.6L20 9" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15" /><path d="M4 20v-5h5" /></svg>);
export const Fork = (p: P) => (<svg {...base(p)}><path d="M9 2v8a3 3 0 0 0 6 0V2" /><path d="M12 13v9" /><path d="M9 22h6" /></svg>);
export const Bars = (p: P) => (<svg {...base(p)}><path d="M5 20V11M12 20V4M19 20v-6" /></svg>);
export const Close = (p: P) => (<svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const Check = (p: P) => (<svg {...base(p)} stroke-width={3}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const Cross = (p: P) => (<svg {...base(p)} stroke-width={3}><path d="M7 7l10 10M17 7 7 17" /></svg>);
export const Speaker = (p: P) => (<svg {...base(p)}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>);
export const Mute = (p: P) => (<svg {...base(p)}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="m16 9.5 5 5M21 9.5l-5 5" /></svg>);
export const Mic = (p: P) => (<svg {...base(p)}><rect x="9" y="2.5" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>);
export const Bulb = (p: P) => (<svg {...base(p)}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>);
export const Lock = (p: P) => (<svg {...base(p)}><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>);
export const Star = (p: P) => (<svg {...base(p)} stroke="none" fill="currentColor"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" /></svg>);
export const Pause = (p: P) => (<svg {...base(p)} stroke="none" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1.2" /><rect x="13.5" y="5" width="4.5" height="14" rx="1.2" /></svg>);
export const Play = (p: P) => (<svg {...base(p)} stroke="none" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z" /></svg>);
export const Note = (p: P) => (<svg {...base(p)} stroke="none" fill="currentColor"><path d="M10 4.5 19 2.5v12.2a3 3 0 1 1-2-2.8V6.6l-5 1.1v9.5a3 3 0 1 1-2-2.8z" /></svg>);
export const Book = (p: P) => (<svg {...base(p)}><path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" /><path d="M4 20a2 2 0 0 0 2 1h13v-3" /></svg>);
export const Trophy = (p: P) => (<svg {...base(p)}><path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="currentColor" /><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8" /></svg>);

export const Wave = (p: P) => (<svg {...base(p)}><path d="M2 12c2.5-6 4.5-6 7 0s4.5 6 7 0 4.5-6 6 0" /><path d="M5 20h14" opacity=".5" /></svg>);
export const Amp = (p: P) => (<svg {...base(p)}><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18" /><circle cx="7" cy="6.5" r=".6" fill="currentColor" /><circle cx="10" cy="6.5" r=".6" fill="currentColor" /><circle cx="12" cy="14.5" r="3" /></svg>);

/** Wordmark glyph: a pick with three strings through it. */
export const Logo = (p: P) => (
  <svg viewBox="0 0 78 84" aria-hidden="true" {...p}>
    <path d={PICK_PATH} fill="var(--blue)" />
    <path d="M28 22v36M39 18v44M50 22v36" stroke="#fff" stroke-width="5" stroke-linecap="round" />
  </svg>
);
