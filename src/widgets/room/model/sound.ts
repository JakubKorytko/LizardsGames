import { body } from './dom';

interface Tone {
  d?: number;
  type?: OscillatorType;
  vol?: number;
  to?: number;
}

let context: AudioContext | null = null;
// off until asked for
let enabled = false;

function beep(
  f: number,
  { d = 0.12, type = 'triangle', vol = 0.12, to = f }: Tone = {},
): void {
  if (!enabled) return;
  context ||= new AudioContext();
  const o = context.createOscillator();
  const g = context.createGain();
  const t = context.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(context.destination);
  o.start(t);
  o.stop(t + d);
}

function toggleSound(): boolean {
  enabled = !enabled;
  return enabled;
}

let partyEnd = 0;

function party(ms: number): void {
  clearTimeout(partyEnd);
  body.classList.add('party');
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => beep(f, { d: 0.4 }), i * 110),
  );
  partyEnd = window.setTimeout(() => body.classList.remove('party'), ms);
}

export { beep, toggleSound, party };
