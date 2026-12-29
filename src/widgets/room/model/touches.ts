import { wear } from './cham';
import { $, $$, fleck, mid, replay, still, wait } from './dom';
import { ivies } from './pointer';
import { beep } from './sound';
import { state } from './state';
import { todo } from './todo';

$$('.case, .fig').forEach((el) => {
  const on = () => wear(el.dataset.id);
  const off = () => wear();
  el.addEventListener('pointerenter', on);
  el.addEventListener('pointerleave', off);
  el.addEventListener('focus', on);
  el.addEventListener('blur', off);
});

function shed(x: number, y: number, i: number): void {
  const leaf = fleck(
    'leaf',
    x + (Math.random() - 0.5) * 50,
    y + (Math.random() - 0.5) * 30,
  );
  const d = (Math.random() - 0.5) * 170;
  const h = Math.min(
    innerHeight - y,
    innerHeight * (0.3 + Math.random() * 0.35),
  );
  const fall = leaf.animate(
    [
      { transform: 'none' },
      { transform: `translate(${d}px,${h * 0.5}px) rotate(200deg)` },
      {
        transform: `translate(${-d / 3}px,${h * 0.9}px) rotate(340deg)`,
        opacity: 1,
        offset: 0.85,
      },
      { transform: `translate(${-d / 3}px,${h}px) rotate(380deg)`, opacity: 0 },
    ],
    { duration: 1800 + i * 260, easing: 'ease-in-out', fill: 'forwards' },
  );
  void fall.finished.then(() => leaf.remove());
}

// the ivy lets pointers through, so a click counts when it lands on a drawn leaf
const masks = new Map<HTMLImageElement, CanvasRenderingContext2D>();

function maskOf(ivy: HTMLImageElement): CanvasRenderingContext2D {
  const known = masks.get(ivy);
  if (known) return known;
  const c = document.createElement('canvas');
  c.width = ivy.naturalWidth;
  c.height = ivy.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(ivy, 0, 0);
  masks.set(ivy, g);
  return g;
}

function leafy(ivy: HTMLImageElement, x: number, y: number): boolean {
  const b = ivy.getBoundingClientRect();
  const u = (x - b.left) / b.width;
  const w = (y - b.top) / b.height;
  if (u < 0 || u >= 1 || w < 0 || w >= 1 || !ivy.naturalWidth) return false;
  const pixel = maskOf(ivy).getImageData(
    u * ivy.naturalWidth,
    w * ivy.naturalHeight,
    1,
    1,
  );
  return pixel.data[3]! > 128;
}

addEventListener('click', (e) => {
  if (state.loading || (e.target as Element).closest('button, a, .todo'))
    return;
  const ivy = ivies.find((i) => leafy(i, e.clientX, e.clientY));
  if (!ivy) return;
  beep(900, { d: 0.18, vol: 0.05, to: 320 });
  todo('ivy');
  if (still) return;
  ivy.animate(
    [
      { transform: 'none' },
      { transform: 'rotate(.8deg)' },
      { transform: 'rotate(-.6deg)' },
      { transform: 'none' },
    ],
    { duration: 600, easing: 'ease-out' },
  );
  for (let i = 0; i < 5; i++) shed(e.clientX, e.clientY, i);
});

let watering = false;

interface Stream {
  x: number;
  y: number;
  fall: number;
  width: number;
}

function pour({ x, y, fall, width }: Stream): void {
  for (let i = 0; i < 14; i++) {
    const drop = fleck('drop', x + (Math.random() - 0.5) * 8, y);
    const falling = drop.animate(
      [
        { transform: 'none' },
        {
          transform: `translate(${-width * 0.06 - Math.random() * 6}px,${fall}px)`,
        },
      ],
      {
        duration: 480,
        delay: i * 70,
        easing: 'cubic-bezier(.4,0,1,1)',
        fill: 'backwards',
      },
    );
    void falling.finished.then(() => drop.remove());
    if (i % 4 === 0)
      beep(700 + Math.random() * 300, {
        d: 0.08,
        type: 'sine',
        vol: 0.04,
        to: 300,
      });
  }
}

async function water(): Promise<void> {
  const plant = $('#plant');
  if (watering) return;
  todo('water');
  if (still) {
    beep(200, { d: 0.2, type: 'sine', vol: 0.06, to: 140 });
    return;
  }
  watering = true;
  const m = mid(plant);
  const cw = Math.max(46, m.w * 0.62);
  const ch = cw * 0.715;
  const x = m.x + m.w * 0.06;
  const y = m.b.top + m.h * 0.12;
  const can = document.createElement('img');
  can.src = '/room/scene/can.webp';
  can.alt = '';
  can.className = 'can';
  can.style.cssText = `left:${x - cw * 0.08}px;top:${y - ch * 0.26}px;width:${cw}px`;
  document.body.append(can);
  const away = `translate(${cw * 0.5}px,${-ch * 0.5}px)`;
  const tilted = 'rotate(-34deg)';
  await can.animate(
    [
      { transform: away, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 320, easing: 'ease-out' },
  ).finished;
  await can.animate([{ transform: 'none' }, { transform: tilted }], {
    duration: 260,
    easing: 'ease-in',
    fill: 'forwards',
  }).finished;
  pour({ x, y, fall: m.b.top + m.h * 0.68 - y, width: m.w });
  await wait(1250);
  replay(plant, 'wob');
  await can.animate(
    [
      { transform: tilted, opacity: 1 },
      { transform: 'none', opacity: 1, offset: 0.45 },
      { transform: away, opacity: 0 },
    ],
    { duration: 560, easing: 'ease-in-out', fill: 'forwards' },
  ).finished;
  can.remove();
  watering = false;
}

$('#plant').addEventListener('click', () => void water());
