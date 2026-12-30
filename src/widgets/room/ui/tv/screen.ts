import { $, body } from '@widgets/room/lib/dom';
import { restartAnimation } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import { beep } from '@widgets/room/lib/sound';
import { GAMES, gameAt } from '@widgets/room/model/config';
import cases from '@widgets/room/ui/cases/cases';
import { chameleon, wear } from '@widgets/room/ui/chameleon/chameleon';
import { HEIGHT, WIDTH, gameToys, noDisc, secretToy } from './toys';
import type { Pointer, Toy } from './toys';
import { onViews, viewsOf } from './views';

// the channel shown with an empty TV
const NO_DISC = -1;
// the channel after the last game
const SECRET = GAMES.length;

const tvCanvas = $<HTMLCanvasElement>('#screen');
const ctx = tvCanvas.getContext('2d')!;
const card = $('#card');
const nameEl = $('#card-name');
const descEl = $('#card-desc');
const link = $<HTMLAnchorElement>('#card-link');

const noise = Object.assign(document.createElement('canvas'), {
  width: 160,
  height: 120,
});

const noiseCtx = noise.getContext('2d')!;
const aim: Pointer = { on: false, x: 320, y: 240, still };
let toy: Toy = noDisc();
let channel = NO_DISC;
let staticLeft = 0;

const currentChannel = () => channel;

function showCard(name: string, desc: string, url?: string): void {
  nameEl.textContent = name;
  descEl.textContent = desc;
  link.hidden = !url;
  if (url) link.href = url;
  restartAnimation(card, 'flip');
}

function showViews(channelNumber: number): void {
  const count = viewsOf(gameAt(channelNumber)?.id);
  $('#card-views').textContent = count
    ? `${count.toLocaleString('en-US')} views`
    : '';
}

function toyFor(channelNumber: number): Toy {
  if (channelNumber === SECRET) return secretToy();
  const game = gameAt(channelNumber);
  return (game && gameToys[game.id]?.()) || noDisc();
}

function markCases(channelNumber: number): void {
  cases.forEach((gameCase, i) => {
    const on = i === channelNumber;
    const action = on ? 'take the disc out' : 'put the disc in the TV';
    gameCase.classList.toggle('playing', on);
    gameCase.classList.toggle('out', on);
    gameCase.setAttribute('aria-pressed', String(on));
    gameCase.setAttribute('aria-label', `${GAMES[i]!.name}: ${action}`);
  });
}

function describe(channelNumber: number): void {
  const game = gameAt(channelNumber);
  if (game) showCard(game.name, game.desc, game.link);
  else if (channelNumber === SECRET) {
    showCard(
      'Channel 0',
      'Three stickers, one spare channel. This one lives only in this TV.',
    );
  } else showCard('No disc in the TV', 'Pick a box from the shelf.');
}

function tune(channelNumber: number): void {
  channel = channelNumber;
  toy = toyFor(channelNumber);
  restartAnimation($('#tvscreen'), 'tuning');
  staticLeft = 0.28;
  beep(1400, {
    duration: 0.2,
    type: 'sawtooth',
    volume: 0.04,
    endFrequency: 90,
  });
  chameleon.baseSkin =
    channelNumber === SECRET ? 'gold' : (gameAt(channelNumber)?.id ?? 'green');
  wear();
  body.classList.toggle('playing', channelNumber !== NO_DISC);
  markCases(channelNumber);
  describe(channelNumber);
  showViews(channelNumber);
}

function drawStatic(): void {
  const picture = noiseCtx.createImageData(160, 120);
  const pixels = new Uint32Array(picture.data.buffer);
  for (let i = 0; i < pixels.length; i++) {
    const shade = (Math.random() * 190) | 0;
    pixels[i] = 0xff000000 | (shade << 16) | (shade << 8) | shade;
  }
  noiseCtx.putImageData(picture, 0, 0);
  ctx.drawImage(noise, 0, 0, WIDTH, HEIGHT);
}

function screenStep(dt: number, time: number): void {
  if (staticLeft > 0) {
    staticLeft -= dt;
    drawStatic();
    return;
  }
  const frozen = still && !aim.on;
  toy.step(ctx, { dt: frozen ? 0 : dt, pointer: aim, time: frozen ? 0 : time });
}

function pointAt(e: PointerEvent): void {
  const box = tvCanvas.getBoundingClientRect();
  aim.x = ((e.clientX - box.left) / box.width) * WIDTH;
  aim.y = ((e.clientY - box.top) / box.height) * HEIGHT;
}

const ARROWS: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [-40, 0],
  ArrowRight: [40, 0],
  ArrowUp: [0, -40],
  ArrowDown: [0, 40],
};

function initScreen(): void {
  onViews(() => showViews(channel));

  tvCanvas.addEventListener('pointermove', (e) => {
    aim.on = true;
    pointAt(e);
  });
  tvCanvas.addEventListener('pointerleave', () => (aim.on = false));
  tvCanvas.addEventListener('pointerdown', (e) => {
    pointAt(e);
    aim.on = true;
    if (toy.click(aim.x, aim.y))
      beep(660, {
        duration: 0.09,
        type: 'square',
        volume: 0.05,
        endFrequency: 330,
      });
  });
  tvCanvas.addEventListener('keydown', (e) => {
    const step = ARROWS[e.key];
    if (step) {
      e.preventDefault();
      aim.on = true;
      aim.x = Math.max(0, Math.min(WIDTH, aim.x + step[0]));
      aim.y = Math.max(0, Math.min(HEIGHT, aim.y + step[1]));
    }
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (toy.key) toy.key();
    else toy.click(aim.x, aim.y);
  });
  tvCanvas.addEventListener('blur', () => (aim.on = false));
}

export {
  NO_DISC,
  SECRET,
  tvCanvas,
  initScreen,
  tune,
  currentChannel,
  screenStep,
};
