import { body } from './dom';

interface Tone {
  duration?: number;
  type?: OscillatorType;
  volume?: number;
  // the pitch slides here over the duration
  endFrequency?: number;
}

let context: AudioContext | null = null;
// off until asked for
let enabled = false;

function beep(
  frequency: number,
  {
    duration = 0.12,
    type = 'triangle',
    volume = 0.12,
    endFrequency = frequency,
  }: Tone = {},
): void {
  if (!enabled) return;
  context ||= new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime;
  const end = start + duration;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
}

function toggleSound(): boolean {
  enabled = !enabled;
  return enabled;
}

// C5, E5, G5, C6: a rising C major chord
const PARTY_NOTES = [523, 659, 784, 1047];
const NOTE_GAP_MS = 110;

let partyEnd = 0;

function party(ms: number): void {
  clearTimeout(partyEnd);
  body.classList.add('party');
  PARTY_NOTES.forEach((note, i) =>
    setTimeout(() => beep(note, { duration: 0.4 }), i * NOTE_GAP_MS),
  );
  partyEnd = window.setTimeout(() => body.classList.remove('party'), ms);
}

export { beep, toggleSound, party };
