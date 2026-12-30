import { $, body, root } from '@widgets/room/lib/dom';
import { boxOf, wait } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import state, { isNight } from '@widgets/room/model/state';
import { lookOnce, wear } from '@widgets/room/ui/chameleon/chameleon';
import { fly } from '@widgets/room/ui/firefly/firefly';
import { lamp, setLamp, sizeFlyLight } from '@widgets/room/ui/lamp/lamp';
import { board, letters, sign } from '@widgets/room/ui/sign/sign';
import { BRAND_WIDTH, LETTER_BOUNDS } from '@widgets/room/ui/sign/sign-paint';
import { tune } from '@widgets/room/ui/tv/screen';
import { toyImages } from '@widgets/room/ui/tv/toys';

interface Point {
  x: number;
  y: number;
}

interface Progress {
  done: number;
  total: number;
}

// share of the window height where the sign is spelled
const SPELL_HEIGHT = 0.46;
// the longest the flight along the sign can take
const SPELL_LIMIT_MS = 9000;

// how far the firefly flies while spelling the sign
const flightWidth = () => Math.min(innerWidth * 0.8, 900);

function preload(): Progress {
  const pictures = [...document.images, ...Object.values(toyImages)];
  const progress = { done: 0, total: pictures.length };
  for (const picture of pictures) {
    void picture
      .decode()
      .catch(() => {})
      .then(() => progress.done++);
  }
  return progress;
}

// moves the sign away from its place on the wall
function liftSign(x: number, y: number, scale: number): void {
  for (const el of [sign, board]) {
    el.style.setProperty('--lx', `${x}px`);
    el.style.setProperty('--ly', `${y}px`);
    el.style.setProperty('--ls', String(scale));
  }
}

// brings the sign, enlarged, to the middle of the window
function presentSign(scale: number): void {
  const stage = $('#stage');
  const designWidth = Number(getComputedStyle(root).getPropertyValue('--sw'));
  // one unit of the room design in pixels
  const unit = stage.offsetWidth / designWidth;
  const stageBox = stage.getBoundingClientRect();
  const height = sign.offsetHeight;
  const centerX = stageBox.left + sign.offsetLeft + sign.offsetWidth / 2;
  const top = stageBox.top + sign.offsetTop - 200 * unit;
  liftSign(
    innerWidth / 2 - centerX,
    innerHeight * SPELL_HEIGHT - top - scale * (200 * unit + height / 2),
    scale,
  );
}

// the firefly lights one letter per loaded piece, a click or a key skips the flight
async function spell(progress: Progress, scale: number): Promise<boolean> {
  const width = flightWidth();
  const height = sign.offsetHeight * scale;
  let skipped = false;
  const skip = () => (skipped = true);
  addEventListener('pointerdown', skip, { once: true });
  addEventListener('keydown', skip, { once: true });
  const left = innerWidth / 2 - width / 2;
  const start = performance.now();
  // share of the sign already flown over, starting a bit before it
  let flown = -0.06;
  await new Promise<void>((done) => {
    let previous = start;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const loaded = progress.done / progress.total;
      // never ahead of the loading
      const limit = loaded >= 1 ? 1.06 : loaded * 0.95;
      flown = Math.min(flown + dt * 0.72, limit);
      const bob = Math.sin(now / 130) * height * 0.16;
      fly.x = left + width * flown;
      fly.y = innerHeight * SPELL_HEIGHT + bob - height * 0.1;
      fly.vx = 120;
      letters.forEach((letter, i) => {
        if (flown > LETTER_BOUNDS[i]![0] / BRAND_WIDTH) letter.keepLit = true;
      });
      if (skipped || flown >= 1.05 || now - start > SPELL_LIMIT_MS) done();
      else requestAnimationFrame(step);
    };
    step(start);
  });
  return skipped;
}

// eased flight along a slight arc
function glide(to: Point, duration: number): Promise<void> {
  const from = { x: fly.x, y: fly.y };
  const start = performance.now();
  return new Promise((done) => {
    const step = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = progress * progress * (3 - 2 * progress);
      const arc = Math.sin(progress * 3.14) * 60;
      fly.x = from.x + (to.x - from.x) * eased;
      fly.y = from.y + (to.y - from.y) * eased - arc;
      if (progress < 1) requestAnimationFrame(step);
      else done();
    };
    step(start);
  });
}

async function flickerLamp(): Promise<void> {
  for (const ms of [70, 90, 50]) {
    setLamp(!isNight());
    await wait(ms);
  }
}

async function intro(progress: Progress): Promise<void> {
  const scale = flightWidth() / sign.offsetWidth;
  presentSign(scale);
  const skipped = await spell(progress, scale);
  letters.forEach((letter) => (letter.keepLit = true));
  await wait(skipped ? 0 : 260);
  const { box, width, height } = boxOf(lamp);
  await glide(
    { x: box.left + width * 0.3, y: box.top + height * 0.42 },
    skipped ? 120 : 520,
  );
  body.classList.add('settle', 'reveal');
  body.classList.remove('loading');
  liftSign(0, 0, 1);
  await flickerLamp();
}

async function boot(): Promise<void> {
  tune(-1);
  wear();
  sizeFlyLight();
  body.classList.add('loading');
  // a click that skips the intro must not reach what the dark hides
  $('#stage').inert = true;
  const progress = preload();
  if (!still) await intro(progress);
  body.classList.remove('loading');
  $('#stage').inert = false;
  setLamp(true);
  letters.forEach((letter) => (letter.keepLit = false));
  state.loading = false;
  Object.assign(fly, { goal: null, vx: 0, vy: 0 });
  if (still) {
    fly.x = innerWidth * 0.5;
    fly.y = innerHeight * 0.4;
    lookOnce();
  }
  await wait(1200);
  body.classList.remove('settle', 'reveal');
  body.dataset.ready = '1';
}

export default boot;
