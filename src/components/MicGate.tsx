import type { ComponentChildren } from 'preact';
import { enableMic, useMic } from '../audio/micstore';
import type { Mic as MicT } from '../audio/engine';
import { Mic } from './Icons';

/** Renders children only once the microphone is on; otherwise asks for it. */
export function MicGate({ children, why, dark = true }: { children: (mic: MicT) => ComponentChildren; why: string; dark?: boolean }) {
  const [state, mic] = useMic();
  if (mic) return <>{children(mic)}</>;
  const msg = {
    off: why,
    asking: 'Waiting for microphone permission…',
    denied: 'Microphone access is blocked. Allow it in your browser’s site settings, then try again — or use “I played it” below.',
    unsupported: 'This browser can’t use the microphone. Use “I played it” below to continue.',
  }[state as 'off'];
  return (
    <div class={dark ? 'mic-stage' : 'mic-off'}>
      <Mic width={44} height={44} style={{ color: 'var(--amber)' }} />
      <p class="hint" style={dark ? undefined : { color: 'var(--ink-2)' }}>{msg}</p>
      {(state === 'off' || state === 'denied') && (
        <button class="btn amber" type="button" onClick={() => void enableMic()}>
          {state === 'denied' ? 'Try the microphone again' : 'Turn on microphone'}
        </button>
      )}
    </div>
  );
}
