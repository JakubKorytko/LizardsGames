import { green } from './config';
import { $, isNight, root, still } from './dom';
import { fly } from './fly';
import { beep, party } from './sound';
import state from './state';

interface Letter {
  lift: number;
  v: number;
  lit: number;
  c: number[];
  glow: number;
  hold: number;
  keep?: boolean;
}

// where each letter starts and ends in the 1056 wide brand drawing
const RUNS: [number, number][] = [
  [4, 258],
  [288, 340],
  [347, 378],
  [385, 445],
  [452, 506],
  [513, 567],
  [574, 628],
  [635, 688],
  [695, 762],
  [769, 824],
  [831, 925],
  [932, 987],
  [994, 1048],
];
// width of the brand drawing the runs are measured in
const BRAND_W = 1056;
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];

const sign = $('#letters');
const board = $('#board');
const ropes = $('.ropes');
const letters: Letter[] = RUNS.map(() => ({
  lift: 0,
  v: 0,
  lit: 0,
  c: [29, 26, 20],
  glow: 0,
  hold: 0,
}));
const pen = document.createElement('canvas');
const ink = pen.getContext('2d')!;
const tint = document.createElement('canvas').getContext('2d')!;
sign.append(pen);

const glyphs = new Image();
glyphs.src = getComputedStyle(root)
  .getPropertyValue('--brand')
  .match(/data:[^"')]+/)![0];
// the eye and pad buttons keep their own colours, which the tinted mask cannot carry
const face = new Image();
face.src = '/room/brand/logo-face.png';

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (p: number[], q: number[], k: number) =>
  p.map((v, i) => v * k + q[i]! * (1 - k));

let accent = rgb(green.a);
let pw = 0;
let ph = 0;
let swing = 0;
let swingV = 0;
let drawn = 0;
let chord = false;
let penKey = '';

function tintSign(hex: string): void {
  accent = rgb(hex);
  letters.forEach((l, i) => (l.hold = still ? 0 : (12 - i) * 0.045));
}

function sizeSign(): void {
  pw = Math.min(
    1500,
    Math.round(sign.offsetWidth * 2 * Math.min(2, devicePixelRatio)),
  );
  ph = Math.round((pw * sign.offsetHeight) / sign.offsetWidth);
  pen.width = pw * 1.2;
  pen.height = ph * 1.8;
  penKey = '';
}

function drawSign(): void {
  if (!pw) sizeSign();
  ink.clearRect(0, 0, pen.width, pen.height);
  const k = (pw * 0.86) / BRAND_W;
  const t = tint.canvas;
  letters.forEach((l, i) => {
    const [a, z] = RUNS[i]!;
    const w = Math.ceil((z - a + 4) * k);
    const h = Math.ceil(ph * 0.8);
    const x = pw * 0.17 + (a - 2) * k;
    const y = ph * 0.5 - l.lift * ph;
    t.width = w;
    t.height = h;
    tint.drawImage(glyphs, a - 2, 0, z - a + 4, 299, 0, 0, w, h);
    tint.globalCompositeOperation = 'source-in';
    tint.fillStyle = `rgb(${l.c.map(Math.round).join(',')})`;
    tint.fillRect(0, 0, w, h);
    ink.shadowColor = `rgba(${accent.join(',')},${l.glow})`;
    ink.shadowBlur = l.glow > 0.02 ? ph * 0.13 : 0;
    ink.drawImage(t, x, y);
    if (i || !face.naturalWidth) return;
    ink.shadowBlur = 0;
    ink.drawImage(face, a - 2, 0, z - a + 4, 299, x, y, w, h);
  });
}

function sway(dt: number, close: boolean, box: DOMRect): void {
  if (
    close &&
    !state.loading &&
    fly.x > box.left &&
    fly.x < box.right &&
    !still
  ) {
    swingV += Math.max(-30, Math.min(30, fly.vx)) * 0.012;
  }
  swingV += (-swing * 14 - swingV * 1.1) * dt;
  swing = Math.max(-5, Math.min(5, swing + swingV * dt));
  if (Math.abs(swing - drawn) <= 0.004) return;
  drawn = swing;
  for (const el of [sign, board, ropes])
    el.style.rotate = `${swing.toFixed(3)}deg`;
}

function colourFor(look: {
  first: boolean;
  shine: boolean;
  on: boolean;
  night: boolean;
}): number[] {
  if (look.shine) return blend(accent, [242, 255, 196], 0.55);
  if (look.night) return [23, 22, 19];
  if (look.on) return blend(accent, [26, 42, 16], 0.62);
  return look.first ? blend(accent, [20, 32, 14], 0.42) : [29, 26, 20];
}

function signStep(dt: number, now: number): void {
  const night = isNight();
  const box = sign.getBoundingClientRect();
  const close = fly.y > box.top - 40 && fly.y < box.bottom + 40 && !fly.eaten;
  sway(dt, close, box);
  let lit = 0;
  let key = '';
  letters.forEach((l, i) => {
    const [a, z] = RUNS[i]!;
    const x = box.left + box.width * (0.02 + ((a + z) / (2 * BRAND_W)) * 0.96);
    const d = Math.abs(fly.x - x) / (box.width * 0.075);
    const on = close && d < 1;
    if (!still) {
      l.v += (((on ? (1 - d) * 0.2 : 0) - l.lift) * 190 - l.v * 15) * dt;
      l.lift += l.v * dt;
    }
    if (on && night && !state.loading) {
      if (now > l.lit) beep(262 * 2 ** (NOTES[i]! / 12), { d: 0.3, vol: 0.07 });
      l.lit = now + 7000;
    }
    const shine = night && (now < l.lit || l.keep === true);
    if (shine) lit++;
    if (l.hold > 0 && !night) {
      l.hold -= dt;
    } else {
      const k = still ? 1 : Math.min(1, dt * (shine || on ? 16 : 6));
      l.c = blend(colourFor({ first: i === 0, shine, on, night }), l.c, k);
      l.glow += ((shine ? 1 : 0) - l.glow) * k;
    }
    key += `${l.c.map(Math.round).join(',')},${l.lift.toFixed(3)},${l.glow.toFixed(2)};`;
  });
  if (key !== penKey && glyphs.complete && face.complete) {
    penKey = key;
    drawSign();
  }
  if (lit === letters.length && !chord && !state.loading) {
    chord = true;
    party(5000);
    setTimeout(() => (chord = false), 12000);
  }
}

export { sign, board, letters, RUNS, BRAND_W, tintSign, sizeSign, signStep };
