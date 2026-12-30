import { $, body } from '@widgets/room/lib/dom';
import { wait } from '@widgets/room/lib/effects';
import { portrait, still } from '@widgets/room/lib/media';
import { beep } from '@widgets/room/lib/sound';
import { SKINS, green } from '@widgets/room/model/config';
import { fly, place } from '@widgets/room/ui/firefly/firefly';
import { tintSign } from '@widgets/room/ui/sign/sign';
import todo from '@widgets/room/ui/todo/todo';
import { rigChameleon, EYE, MOUTH, VIEW } from './rig';
import { hideTongue, stretchTongue, thickenTongue } from './tongue';

const cham = $('#cham');
const glow = $('#chamglow');
const hit = $('#chamhit');
const trio = [cham, glow, hit];
const rig = rigChameleon(cham, glow);

const chameleon = { busy: false, lastMeal: -1e9, baseSkin: 'green' };
let perch = 0;

function skin(name: string): void {
  const colors = SKINS[name] ?? green;
  for (const el of trio) el.style.setProperty('--skin', colors.filter);
  body.style.setProperty('--accent', colors.accent);
  tintSign(colors.accent);
}

const wear = (name?: string) => skin(name || chameleon.baseSkin);

const facing = () => (cham.classList.contains('flipx') ? -1 : 1);

interface Spot {
  x: number;
  y: number;
  // size of the chameleon on screen against its drawing
  scale: number;
}

// fx and fy are fractions of the box the chameleon sits in
function chamPoint(fx: number, fy: number): Spot {
  const box = cham.getBoundingClientRect();
  const across = facing() < 0 ? 1 - fx : fx;
  return {
    x: box.left + box.width * across,
    y: box.top + box.height * fy,
    scale: box.width / VIEW[0],
  };
}

// The svg keeps its ratio inside the box, so its drawing is shorter than the box on some perches.
const eyeAt = () => chamPoint(EYE[0] / VIEW[0], EYE[1] / VIEW[1]);
const mouthAt = () => chamPoint(MOUTH[0] / VIEW[0], MOUTH[1] / VIEW[1]);

function lookOnce(): void {
  const eye = eyeAt();
  rig.look((fly.x - eye.x) * facing(), fly.y - eye.y);
  place();
}

function settle(): void {
  if (portrait() && perch > 1) perch = 0;
  trio.forEach((el) => {
    el.classList.remove('p0', 'p1', 'p2');
    el.classList.add(`p${perch}`);
    el.classList.toggle('flipx', perch === 1 && portrait());
  });
}

async function moveHouse(to?: number): Promise<void> {
  if (chameleon.busy) return;
  chameleon.busy = true;
  body.classList.add('vanish');
  rig.blink(false);
  beep(500, { duration: 0.5, type: 'sine', volume: 0.08, endFrequency: 120 });
  trio.forEach((el) => el.classList.add('gone'));
  await wait(1250);
  // portrait has room on the TV only, so there the second spot is the same one, turned around
  const spots = portrait() ? 2 : 3;
  perch = (to ?? perch + 1 + ((Math.random() * (spots - 1)) | 0)) % spots;
  settle();
  await wait(700);
  trio.forEach((el) => el.classList.remove('gone'));
  await wait(700);
  body.classList.remove('vanish');
  chameleon.busy = false;
}

// frame gets the progress from 0 to 1
function animate(ms: number, frame: (progress: number) => void): Promise<void> {
  return new Promise((done) => {
    if (still) {
      frame(1);
      done();
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / ms));
      frame(progress);
      if (progress < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
}

async function shootTongue(mouth: Spot, target: Spot): Promise<void> {
  beep(180, { type: 'sawtooth', volume: 0.07, endFrequency: 900 });
  await animate(110, (progress) => {
    // a hand held firefly can still move, so the tongue follows it
    if (!fly.auto) Object.assign(target, { x: fly.x, y: fly.y });
    stretchTongue(mouth, target, { reach: progress, scale: mouth.scale });
  });
}

function grabFly(): void {
  fly.eaten = true;
  todo('feed');
  body.classList.add('eaten');
  fly.el.classList.add('caught');
  beep(240, { duration: 0.08, type: 'square', volume: 0.06 });
}

async function reelIn(mouth: Spot, target: Spot): Promise<void> {
  await animate(210, (progress) => {
    const tip = stretchTongue(mouth, target, {
      reach: 1 - progress,
      scale: mouth.scale,
    });
    const shrink = 1 - progress * 0.6;
    fly.el.style.transform = `translate(${tip.x}px,${tip.y}px) scale(${shrink})`;
  });
  fly.el.classList.remove('caught');
  hideTongue();
}

async function catchFly(): Promise<void> {
  const mouth = mouthAt();
  const target = { x: fly.x, y: fly.y, scale: mouth.scale };
  thickenTongue(mouth.scale);

  await shootTongue(mouth, target);
  grabFly();
  await wait(90);
  await reelIn(mouth, target);
}

async function spitOut(): Promise<void> {
  const mouth = mouthAt();
  body.classList.remove('full');
  body.classList.add('eating');
  beep(90, {
    duration: 0.22,
    type: 'sawtooth',
    volume: 0.09,
    endFrequency: 60,
  });

  // the target is read each frame, so the firefly lands where the pointer is by then
  if (!fly.auto) {
    fly.el.classList.add('caught');
    await animate(420, (progress) => {
      const eased = 1 - (1 - progress) ** 3;
      const arc = Math.sin(progress * Math.PI) * 90 * mouth.scale;
      const x = mouth.x + (fly.x - mouth.x) * eased;
      const y = mouth.y + (fly.y - mouth.y) * eased - arc;
      const spin = progress * 720;
      fly.el.style.transform = `translate(${x}px,${y}px) rotate(${spin}deg)`;
    });
  }
  fly.el.classList.remove('caught');
  body.classList.remove('eating', 'eaten');
  fly.eaten = false;
  if (fly.auto) {
    const launch = { x: mouth.x, y: mouth.y, vx: -300, vy: -260, goal: null };
    Object.assign(fly, launch);
  }
}

async function snap(): Promise<void> {
  if (chameleon.busy || fly.eaten) return;
  chameleon.busy = true;
  chameleon.lastMeal = performance.now();
  body.classList.add('eating');
  rig.blink(false);
  await catchFly();
  body.classList.remove('eating');
  body.classList.add('full');
  rig.blink(true);
  await wait(180);
  rig.blink(false);
  await wait(1500);
  await spitOut();
  chameleon.lastMeal = performance.now();
  chameleon.busy = false;
}

function initChameleon(): void {
  hit.addEventListener('click', () => {
    void (performance.now() - chameleon.lastMeal > 5000 ? snap() : moveHouse());
  });
}

export {
  chameleon,
  initChameleon,
  rig,
  wear,
  facing,
  eyeAt,
  lookOnce,
  settle,
  moveHouse,
  snap,
};
