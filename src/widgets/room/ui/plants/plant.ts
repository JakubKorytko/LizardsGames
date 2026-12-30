import { $, body } from '@widgets/room/lib/dom';
import {
  addParticle,
  boxOf,
  restartAnimation,
  wait,
} from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import { beep } from '@widgets/room/lib/sound';
import todo from '@widgets/room/ui/todo/todo';

interface Stream {
  x: number;
  y: number;
  fall: number;
  width: number;
}

const DROPS = 14;
const DROP_GAP_MS = 70;
const TILTED = 'rotate(-34deg)';

const plant = $('#plant');
let watering = false;

function pour({ x, y, fall, width }: Stream): void {
  for (let i = 0; i < DROPS; i++) {
    const drop = addParticle('drop', x + (Math.random() - 0.5) * 8, y);
    const drift = -width * 0.06 - Math.random() * 6;
    const falling = drop.animate(
      [{ transform: 'none' }, { transform: `translate(${drift}px,${fall}px)` }],
      {
        duration: 480,
        delay: i * DROP_GAP_MS,
        easing: 'cubic-bezier(.4,0,1,1)',
        fill: 'backwards',
      },
    );
    void falling.finished.then(() => drop.remove());
    // a splash for every fourth drop is enough to hear
    if (i % 4 === 0) {
      beep(700 + Math.random() * 300, {
        duration: 0.08,
        type: 'sine',
        volume: 0.04,
        endFrequency: 300,
      });
    }
  }
}

function placeCan(spout: { x: number; y: number }, width: number) {
  const height = width * 0.715;
  const can = document.createElement('img');
  can.src = '/room/scene/can.webp';
  can.alt = '';
  can.className = 'can';
  can.style.cssText = `left:${spout.x - width * 0.08}px;top:${spout.y - height * 0.26}px;width:${width}px`;
  body.append(can);
  // where the can flies in from and leaves to
  const away = `translate(${width * 0.5}px,${-height * 0.5}px)`;
  return { can, away };
}

async function water(): Promise<void> {
  if (watering) return;
  todo('water');
  if (still) {
    beep(200, { duration: 0.2, type: 'sine', volume: 0.06, endFrequency: 140 });
    return;
  }
  watering = true;
  const pot = boxOf(plant);
  const spout = {
    x: pot.x + pot.width * 0.06,
    y: pot.box.top + pot.height * 0.12,
  };
  const { can, away } = placeCan(spout, Math.max(46, pot.width * 0.62));

  await can.animate(
    [
      { transform: away, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 320, easing: 'ease-out' },
  ).finished;
  await can.animate([{ transform: 'none' }, { transform: TILTED }], {
    duration: 260,
    easing: 'ease-in',
    fill: 'forwards',
  }).finished;

  const soil = pot.box.top + pot.height * 0.68;
  pour({ ...spout, fall: soil - spout.y, width: pot.width });
  await wait(1250);
  restartAnimation(plant, 'wob');

  await can.animate(
    [
      { transform: TILTED, opacity: 1 },
      { transform: 'none', opacity: 1, offset: 0.45 },
      { transform: away, opacity: 0 },
    ],
    { duration: 560, easing: 'ease-in-out', fill: 'forwards' },
  ).finished;
  can.remove();
  watering = false;
}

function initPlant(): void {
  plant.addEventListener('click', () => void water());
}

export default initPlant;
