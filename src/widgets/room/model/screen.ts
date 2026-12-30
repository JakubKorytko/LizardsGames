import cases from './build';
import { chameleon, wear } from './cham';
import { GAMES, gameAt } from './config';
import { $, body, replay, still } from './dom';
import { beep } from './sound';
import { H, W, gameToys, noDisc, secretToy } from './toys';
import type { Pointer, Toy } from './toys';
import { onViews, viewsOf } from './views';

// the channel after the last game
const SECRET = GAMES.length;

const cv = $<HTMLCanvasElement>('#screen');
const ctx = cv.getContext('2d')!;
const card = $('#card');
const nameEl = $('#card-name');
const descEl = $('#card-desc');
const link = $<HTMLAnchorElement>('#card-link');
const noise = Object.assign(document.createElement('canvas'), {
  width: 160,
  height: 120,
});
const nctx = noise.getContext('2d')!;
const ptr: Pointer = { on: false, x: 320, y: 240, still };
let toy: Toy = noDisc();
let channel = -1;
let blip = 0;

const currentChannel = () => channel;

function label(name: string, desc: string, url?: string): void {
  nameEl.textContent = name;
  descEl.textContent = desc;
  link.hidden = !url;
  if (url) link.href = url;
  replay(card, 'flip');
}

function showViews(ch: number): void {
  const count = viewsOf(gameAt(ch)?.id);
  $('#card-views').textContent = count
    ? `${count.toLocaleString('en-US')} views`
    : '';
}

function toyFor(ch: number): Toy {
  if (ch === SECRET) return secretToy();
  const game = gameAt(ch);
  return (game && gameToys[game.id]?.()) || noDisc();
}

function markCases(ch: number): void {
  cases.forEach((c, i) => {
    const on = i === ch;
    const action = on ? 'take the disc out' : 'put the disc in the TV';
    c.classList.toggle('playing', on);
    c.classList.toggle('out', on);
    c.setAttribute('aria-pressed', String(on));
    c.setAttribute('aria-label', `${GAMES[i]!.name}: ${action}`);
  });
}

function describe(ch: number): void {
  const game = gameAt(ch);
  if (game) label(game.name, game.desc, game.link);
  else if (ch === SECRET) {
    label(
      'Channel 0',
      'Three stickers, one spare channel. This one lives only in this TV.',
    );
  } else label('No disc in the TV', 'Pick a box from the shelf.');
}

function tune(ch: number): void {
  channel = ch;
  toy = toyFor(ch);
  replay($('#tvscreen'), 'tuning');
  blip = 0.28;
  beep(1400, { d: 0.2, type: 'sawtooth', vol: 0.04, to: 90 });
  chameleon.baseSkin = ch === SECRET ? 'gold' : (gameAt(ch)?.id ?? 'green');
  wear();
  body.classList.toggle('playing', ch >= 0);
  markCases(ch);
  describe(ch);
  showViews(ch);
}

function drawStatic(): void {
  const im = nctx.createImageData(160, 120);
  const pixels = new Uint32Array(im.data.buffer);
  for (let i = 0; i < pixels.length; i++) {
    const v = (Math.random() * 190) | 0;
    pixels[i] = 0xff000000 | (v << 16) | (v << 8) | v;
  }
  nctx.putImageData(im, 0, 0);
  ctx.drawImage(noise, 0, 0, W, H);
}

function screenStep(dt: number, t: number): void {
  if (blip > 0) {
    blip -= dt;
    drawStatic();
    return;
  }
  const frozen = still && !ptr.on;
  toy.step(ctx, { dt: frozen ? 0 : dt, p: ptr, t: frozen ? 0 : t });
}

function pointAt(e: PointerEvent): void {
  const b = cv.getBoundingClientRect();
  ptr.x = ((e.clientX - b.left) / b.width) * W;
  ptr.y = ((e.clientY - b.top) / b.height) * H;
}

const ARROWS: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [-40, 0],
  ArrowRight: [40, 0],
  ArrowUp: [0, -40],
  ArrowDown: [0, 40],
};

onViews(() => showViews(channel));

cv.addEventListener('pointermove', (e) => {
  ptr.on = true;
  pointAt(e);
});
cv.addEventListener('pointerleave', () => (ptr.on = false));
cv.addEventListener('pointerdown', (e) => {
  pointAt(e);
  ptr.on = true;
  if (toy.click(ptr.x, ptr.y))
    beep(660, { d: 0.09, type: 'square', vol: 0.05, to: 330 });
});
cv.addEventListener('keydown', (e) => {
  const step = ARROWS[e.key];
  if (step) {
    e.preventDefault();
    ptr.on = true;
    ptr.x = Math.max(0, Math.min(W, ptr.x + step[0]));
    ptr.y = Math.max(0, Math.min(H, ptr.y + step[1]));
  }
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (toy.key) toy.key();
  else toy.click(ptr.x, ptr.y);
});
cv.addEventListener('blur', () => (ptr.on = false));

export { SECRET, cv, tune, currentChannel, screenStep };
