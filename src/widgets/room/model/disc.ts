import cases from './build';
import { $, mid, still, wait } from './dom';
import { SECRET, currentChannel, tune } from './screen';
import { beep, toggleSound } from './sound';
import state from './state';
import todo from './todo';

interface Spot {
  x: number;
  y: number;
}

interface Pose {
  sx: number;
  sy: number;
  rot?: number;
}

let inserting = false;
let turn = 0;
// widths the case and the disc are drawn at in the CSS, before scaling
const CASE_W = 215;
const DISC_R = 84;

const isInserting = () => inserting;
const ejecting = () => cases.some((c) => c.dataset.back);

const at = (radius: number, to: Spot, { sx, sy, rot }: Pose) => {
  const spin = rot === undefined ? '' : ` rotate(${rot}deg)`;
  return `translate(${to.x - radius}px,${to.y - radius}px) scale(${sx},${sy})${spin}`;
};

// The disc leaving the TV is a copy, so it can cross paths with the one going in.
async function eject(i: number): Promise<void> {
  // eject also gets called for an empty TV
  const c: HTMLButtonElement | undefined = cases.find((_, n) => n === i);
  if (still || !c || c.dataset.back) return;
  c.dataset.back = '1';
  c.classList.add('out', 'active', 'returning');
  const disc = $('#disc').cloneNode() as HTMLElement;
  const slot = mid($('#slot'));
  disc.removeAttribute('id');
  $('#disc').after(disc);
  const s = c.offsetWidth / CASE_W;
  const r = DISC_R * s;
  const k = (slot.w * 0.92) / (2 * DISC_R * s);
  disc.style.setProperty('--cs', `${s}px`);
  const up = { x: slot.x, y: slot.y - r * 1.4 };
  const whole = { sx: 1, sy: 1 };
  beep(500, { d: 0.1, type: 'square', vol: 0.05, to: 300 });
  await disc.animate(
    [
      { opacity: 1, transform: at(r, slot, { sx: k, sy: 0.05 }) },
      { opacity: 1, transform: at(r, up, whole) },
    ],
    { duration: 280, easing: 'ease-out', fill: 'forwards' },
  ).finished;
  const f = mid($('.cd', c));
  const e = f.w / (2 * DISC_R * s);
  await disc.animate(
    [
      { opacity: 1, transform: at(r, up, whole) },
      { opacity: 1, transform: at(r, f, { sx: e, sy: e }) },
    ],
    { duration: 340, easing: 'ease-in-out', fill: 'forwards' },
  ).finished;
  if (currentChannel() !== i) c.classList.remove('out');
  disc.remove();
  await wait(120);
  c.classList.remove('active', 'returning');
  delete c.dataset.back;
}

async function flyDisc(c: HTMLElement): Promise<void> {
  const disc = $('#disc');
  const slot = mid($('#slot'));
  c.classList.add('active');
  beep(300, { d: 0.1, type: 'square', vol: 0.05, to: 500 });
  await wait(750);
  const f = mid($('.cd', c));
  const s = f.w / (2 * DISC_R);
  disc.style.setProperty('--cs', `${s}px`);
  const r = DISC_R * s;
  const k = (slot.w * 0.92) / (2 * DISC_R * s);
  const top = Math.max(r * 0.7, Math.min(f.y, slot.y) - f.h * 1.1);
  const lifted = { x: f.x, y: f.y - f.h * 0.45 };
  const half = { x: (f.x + slot.x) / 2, y: top };
  const above = { x: slot.x, y: slot.y - 6 * s };
  const animation = disc.animate(
    [
      {
        opacity: 1,
        transform: at(r, f, { sx: 1, sy: 1, rot: 0 }),
        easing: 'ease-in-out',
      },
      {
        opacity: 1,
        offset: 0.24,
        transform: at(r, lifted, { sx: 1.12, sy: 1.12, rot: 30 }),
        easing: 'ease-in',
      },
      {
        opacity: 1,
        offset: 0.57,
        transform: at(r, half, { sx: 1.1, sy: 1.1, rot: 420 }),
        easing: 'ease-in',
      },
      {
        opacity: 1,
        offset: 0.87,
        transform: at(r, above, { sx: k, sy: 0.12, rot: 720 }),
      },
      {
        opacity: 1,
        transform: at(r, slot, { sx: k * 0.9, sy: 0.01, rot: 720 }),
      },
    ],
    { duration: 1250 },
  );
  c.classList.add('out');
  setTimeout(() => c.classList.remove('active'), 560);
  await animation.finished;
  beep(120, { d: 0.15, type: 'square', vol: 0.08, to: 70 });
}

async function insert(i: number): Promise<void> {
  if (inserting) return;
  if (ejecting()) {
    // the click waits for the disc on its way back
    inserting = true;
    while (ejecting()) await wait(50);
    inserting = false;
  }
  const old = currentChannel();
  if (i === old) {
    tune(-1);
    await eject(old);
    return;
  }
  if (old >= 0) {
    inserting = true;
    tune(-1);
    await eject(old);
    await wait(180);
  }
  inserting = true;
  if (!still) await flyDisc(cases[i]!);
  inserting = false;
  tune(i);
  todo('play');
}

function showSecret(): void {
  const old = currentChannel();
  tune(SECRET);
  void eject(old);
}

cases.forEach((c, i) => c.addEventListener('click', () => void insert(i)));

const channelKnob = $('#k-ch');
const soundKnob = $('#k-snd');

channelKnob.addEventListener('click', () => {
  if (inserting || ejecting()) return;
  turn += 72;
  channelKnob.style.rotate = `${turn}deg`;
  const old = currentChannel();
  const next = old + 1 > (state.unlocked ? SECRET : SECRET - 1) ? -1 : old + 1;
  if (next >= 0 && next < SECRET) {
    void insert(next);
    return;
  }
  tune(next);
  void eject(old);
});

soundKnob.addEventListener('click', () => {
  soundKnob.setAttribute('aria-pressed', String(toggleSound()));
  beep(700, { d: 0.15 });
});

export { isInserting, showSecret };
