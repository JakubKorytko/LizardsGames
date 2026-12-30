import { $ } from '@widgets/room/lib/dom';
import { still } from '@widgets/room/lib/media';
import { beep, party } from '@widgets/room/lib/sound';
import { green } from '@widgets/room/model/config';
import state, { isNight } from '@widgets/room/model/state';
import { fly } from '@widgets/room/ui/firefly/firefly';
import {
  BRAND_WIDTH,
  LETTER_BOUNDS,
  drawSign,
  isPaintReady,
  rounded,
  sizeSign,
} from './sign-paint';
import type { Letter } from './sign-paint';

interface LetterState {
  first: boolean;
  touched: boolean;
  shine: boolean;
  night: boolean;
}

// in Hz, the letters play their notes up from here
const MIDDLE_C = 262;
// semitones above middle C, one for each letter
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];

const PLAIN_INK = [29, 26, 20];
const NIGHT_INK = [23, 22, 19];
// each of these is mixed with the accent color
const SHINE_TINT = [242, 255, 196];
const TOUCH_TINT = [26, 42, 16];
const FIRST_LETTER_TINT = [20, 32, 14];

const LIT_MS = 7000;
const PARTY_MS = 5000;
const PARTY_PAUSE_MS = 12000;

const sign = $('#letters');
const board = $('#board');
const ropes = $('.ropes');

const letters: Letter[] = LETTER_BOUNDS.map(() => ({
  lift: 0,
  speed: 0,
  litUntil: 0,
  color: PLAIN_INK,
  glow: 0,
  delay: 0,
}));

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const blend = (first: number[], second: number[], share: number) =>
  first.map((value, i) => value * share + second[i]! * (1 - share));

let accent = rgb(green.accent);
// the sign hangs on ropes, angles are in degrees
const swing = { angle: 0, speed: 0, painted: 0 };
let partyPlaying = false;
let lastDrawing = '';

function tintSign(hex: string): void {
  accent = rgb(hex);
  // the new color runs along the sign from the last letter to the first
  letters.forEach((letter, i) => {
    letter.delay = still ? 0 : (letters.length - 1 - i) * 0.045;
  });
}

// the whole sign swings when the firefly pushes through it
function sway(dt: number, close: boolean, box: DOMRect): void {
  const inside = fly.x > box.left && fly.x < box.right;
  if (close && inside && !state.loading && !still) {
    swing.speed += Math.max(-30, Math.min(30, fly.vx)) * 0.012;
  }
  swing.speed += (-swing.angle * 14 - swing.speed * 1.1) * dt;
  swing.angle = Math.max(-5, Math.min(5, swing.angle + swing.speed * dt));
  if (Math.abs(swing.angle - swing.painted) <= 0.004) return;
  swing.painted = swing.angle;
  for (const el of [sign, board, ropes]) {
    el.style.rotate = `${swing.angle.toFixed(3)}deg`;
  }
}

function resizeSign(): void {
  sizeSign();
  // the canvas is blank after a resize
  lastDrawing = '';
}

// 1 with the firefly right above the letter, 0 or less when it is out of reach
function nearness(i: number, box: DOMRect): number {
  const [start, end] = LETTER_BOUNDS[i]!;
  const middle = (start + end) / (2 * BRAND_WIDTH);
  const x = box.left + box.width * (0.02 + middle * 0.96);
  return 1 - Math.abs(fly.x - x) / (box.width * 0.075);
}

// a spring pulls the letter towards the height it should be at
function bounce(letter: Letter, closeness: number, dt: number): void {
  const target = closeness * 0.2;
  letter.speed += ((target - letter.lift) * 190 - letter.speed * 15) * dt;
  letter.lift += letter.speed * dt;
}

function light(letter: Letter, i: number, now: number): void {
  if (now > letter.litUntil) {
    const frequency = MIDDLE_C * 2 ** (NOTES[i]! / 12);
    beep(frequency, { duration: 0.3, volume: 0.07 });
  }
  letter.litUntil = now + LIT_MS;
}

function colorFor({ first, touched, shine, night }: LetterState): number[] {
  if (shine) return blend(accent, SHINE_TINT, 0.55);
  if (night) return NIGHT_INK;
  if (touched) return blend(accent, TOUCH_TINT, 0.62);
  return first ? blend(accent, FIRST_LETTER_TINT, 0.42) : PLAIN_INK;
}

function fade(letter: Letter, look: LetterState, dt: number): void {
  if (letter.delay > 0 && !look.night) {
    letter.delay -= dt;
    return;
  }
  const rate = look.shine || look.touched ? 16 : 6;
  const step = still ? 1 : Math.min(1, dt * rate);
  letter.color = blend(colorFor(look), letter.color, step);
  letter.glow += ((look.shine ? 1 : 0) - letter.glow) * step;
}

function redrawIfChanged(): void {
  const drawing = letters
    .map(
      ({ color, lift, glow }) =>
        `${rounded(color)},${lift.toFixed(3)},${glow.toFixed(2)}`,
    )
    .join(';');
  if (drawing === lastDrawing || !isPaintReady()) return;
  lastDrawing = drawing;
  drawSign(letters, accent);
}

function startParty(): void {
  if (partyPlaying || state.loading) return;
  partyPlaying = true;
  party(PARTY_MS);
  setTimeout(() => (partyPlaying = false), PARTY_PAUSE_MS);
}

function signStep(dt: number, now: number): void {
  const night = isNight();
  const box = sign.getBoundingClientRect();
  const close = fly.y > box.top - 40 && fly.y < box.bottom + 40 && !fly.eaten;
  sway(dt, close, box);

  const shining = letters.map((letter, i) => {
    const closeness = nearness(i, box);
    const touched = close && closeness > 0;
    if (!still) bounce(letter, touched ? closeness : 0, dt);
    if (touched && night && !state.loading) light(letter, i, now);
    const shine = night && (now < letter.litUntil || letter.keepLit === true);
    fade(letter, { first: i === 0, touched, shine, night }, dt);
    return shine;
  });

  redrawIfChanged();
  if (shining.every(Boolean)) startParty();
}

export { sign, board, letters, tintSign, resizeSign, signStep };
