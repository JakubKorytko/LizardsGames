import { lookOnce, wear } from './cham';
import { $, body, isNight, mid, root, still, wait } from './dom';
import { fly } from './fly';
import { lamp, measure, setLamp } from './lamp';
import { tune } from './screen';
import { RUNS, BRAND_W, board, letters, sign } from './sign';
import state from './state';
import { toyImages } from './toys';

type Point = { x: number; y: number };

// how far the firefly flies while spelling the sign
const flightWidth = () => Math.min(innerWidth * 0.8, 900);

function preload(): { done: number; total: number } {
  const pics = [...document.images, ...Object.values(toyImages)];
  const progress = { done: 0, total: pics.length };
  for (const pic of pics) {
    void pic
      .decode()
      .catch(() => {})
      .then(() => progress.done++);
  }
  return progress;
}

function liftSign(x: number, y: number, scale: number): void {
  for (const el of [sign, board]) {
    el.style.setProperty('--lx', `${x}px`);
    el.style.setProperty('--ly', `${y}px`);
    el.style.setProperty('--ls', String(scale));
  }
}

// the firefly lights one letter per loaded piece, a click or a key skips the flight
async function spell(
  progress: { done: number; total: number },
  scale: number,
): Promise<boolean> {
  const target = flightWidth();
  const height = sign.offsetHeight * scale;
  let skip = false;
  const skipIt = () => (skip = true);
  addEventListener('pointerdown', skipIt, { once: true });
  addEventListener('keydown', skipIt, { once: true });
  const left = innerWidth / 2 - target / 2;
  const t0 = performance.now();
  let prog = -0.06;
  await new Promise<void>((done) => {
    let previous = t0;
    const go = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const cap = progress.done / progress.total;
      prog = Math.min(prog + dt * 0.72, cap >= 1 ? 1.06 : cap * 0.95);
      fly.x = left + target * prog;
      fly.y =
        innerHeight * 0.46 + Math.sin(now / 130) * height * 0.16 - height * 0.1;
      fly.vx = 120;
      letters.forEach((l, i) => {
        if (prog > RUNS[i]![0] / BRAND_W) l.keep = true;
      });
      if (skip || prog >= 1.05 || now - t0 > 9000) done();
      else requestAnimationFrame(go);
    };
    go(t0);
  });
  return skip;
}

function glide(to: Point, duration: number): Promise<void> {
  const from = { x: fly.x, y: fly.y };
  const t0 = performance.now();
  return new Promise((done) => {
    const go = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / duration));
      const e = k * k * (3 - 2 * k);
      fly.x = from.x + (to.x - from.x) * e;
      fly.y = from.y + (to.y - from.y) * e - Math.sin(k * 3.14) * 60;
      if (k < 1) requestAnimationFrame(go);
      else done();
    };
    go(t0);
  });
}

async function intro(progress: { done: number; total: number }): Promise<void> {
  const stage = $('#stage');
  const u =
    stage.offsetWidth / Number(getComputedStyle(root).getPropertyValue('--sw'));
  const w = sign.offsetWidth;
  const h = sign.offsetHeight;
  const scale = flightWidth() / w;
  const st = stage.getBoundingClientRect();
  const ox = st.left + sign.offsetLeft + w / 2;
  const oy = st.top + sign.offsetTop - 200 * u;
  liftSign(
    innerWidth / 2 - ox,
    innerHeight * 0.46 - oy - scale * (200 * u + h / 2),
    scale,
  );
  const skip = await spell(progress, scale);
  letters.forEach((l) => (l.keep = true));
  await wait(skip ? 0 : 260);
  const m = mid(lamp);
  await glide(
    { x: m.b.left + m.w * 0.3, y: m.b.top + m.h * 0.42 },
    skip ? 120 : 520,
  );
  body.classList.add('settle', 'reveal');
  body.classList.remove('loading');
  liftSign(0, 0, 1);
  for (const ms of [70, 90, 50]) {
    setLamp(!isNight());
    await wait(ms);
  }
}

async function boot(): Promise<void> {
  tune(-1);
  wear();
  measure();
  body.classList.add('loading');
  // a click that skips the intro must not reach what the dark hides
  $('#stage').inert = true;
  const progress = preload();
  if (!still) await intro(progress);
  body.classList.remove('loading');
  $('#stage').inert = false;
  setLamp(true);
  letters.forEach((l) => (l.keep = false));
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
