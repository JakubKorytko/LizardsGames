import { SKINS, green } from './config';
import { $, body, portrait, still, wait } from './dom';
import { fly, place } from './fly';
import { drawChameleon, EYE, MOUTH, VIEW } from './rig';
import { tintSign } from './sign';
import { beep } from './sound';
import todo from './todo';

const cham = $('#cham');
const glow = $('#chamglow');
const hit = $('#chamhit');
const trio = [cham, glow, hit];
const tongue = $<SVGPathElement>('#tg-line');
const tip = $<SVGCircleElement>('#tg-tip');
const rig = drawChameleon(cham, glow);

const chameleon = { busy: false, lastMeal: -1e9, baseSkin: 'green' };
let perch = 0;

function skin(name: string): void {
  const k = SKINS[name] ?? green;
  for (const el of trio) el.style.setProperty('--skin', k.f);
  body.style.setProperty('--a', k.a);
  tintSign(k.a);
}

const wear = (name?: string) => skin(name || chameleon.baseSkin);

const facing = () => (cham.classList.contains('flipx') ? -1 : 1);

function chamPoint(fx: number, fy: number) {
  const b = cham.getBoundingClientRect();
  const f = facing() < 0 ? 1 - fx : fx;
  return {
    x: b.left + b.width * f,
    y: b.top + b.height * fy,
    k: b.width / VIEW[0],
  };
}

// The svg keeps its ratio inside the box, so its drawing is shorter than the box on some perches.
const eyeAt = () => chamPoint(EYE[0] / VIEW[0], EYE[1] / VIEW[1]);
const mouthAt = () => chamPoint(MOUTH[0] / VIEW[0], MOUTH[1] / VIEW[1]);

function lookOnce(): void {
  const e = eyeAt();
  rig.look((fly.x - e.x) * facing(), fly.y - e.y);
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
  beep(500, { d: 0.5, type: 'sine', vol: 0.08, to: 120 });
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

function animate(ms: number, frame: (k: number) => void): Promise<void> {
  return new Promise((done) => {
    if (still) {
      frame(1);
      done();
      return;
    }
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / ms));
      frame(k);
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
}

async function catchFly(): Promise<void> {
  const m = mouthAt();
  const target = { x: fly.x, y: fly.y };
  const w = Math.max(5, 15 * m.k);
  tongue.setAttribute('stroke-width', String(w));
  tip.setAttribute('r', String(w * 0.95));
  const draw = (k: number) => {
    const x = m.x + (target.x - m.x) * k;
    const y = m.y + (target.y - m.y) * k;
    const sag = Math.sin(k * 3) * 16 * m.k;
    tongue.setAttribute(
      'd',
      `M${m.x},${m.y} Q${(m.x + x) / 2},${(m.y + y) / 2 + sag} ${x},${y}`,
    );
    tip.setAttribute('cx', String(x));
    tip.setAttribute('cy', String(y));
    return { x, y };
  };
  beep(180, { type: 'sawtooth', vol: 0.07, to: 900 });
  await animate(110, (k) => {
    if (!fly.auto) Object.assign(target, { x: fly.x, y: fly.y });
    draw(k);
  });
  fly.eaten = true;
  todo('feed');
  body.classList.add('eaten');
  fly.el.classList.add('caught');
  beep(240, { d: 0.08, type: 'square', vol: 0.06 });
  await wait(90);
  await animate(210, (k) => {
    const p = draw(1 - k);
    fly.el.style.transform = `translate(${p.x}px,${p.y}px) scale(${1 - k * 0.6})`;
  });
  fly.el.classList.remove('caught');
  tongue.setAttribute('d', '');
  tip.setAttribute('r', '0');
}

async function spitOut(): Promise<void> {
  const e = mouthAt();
  body.classList.remove('full');
  body.classList.add('eating');
  beep(90, { d: 0.22, type: 'sawtooth', vol: 0.09, to: 60 });

  // the target is read each frame, so the firefly lands where the pointer is by then
  if (!fly.auto) {
    fly.el.classList.add('caught');
    await animate(420, (k) => {
      const q = 1 - (1 - k) ** 3;
      const x = e.x + (fly.x - e.x) * q;
      const y = e.y + (fly.y - e.y) * q - Math.sin(k * Math.PI) * 90 * e.k;
      fly.el.style.transform = `translate(${x}px,${y}px) rotate(${k * 720}deg)`;
    });
  }
  fly.el.classList.remove('caught');
  body.classList.remove('eating', 'eaten');
  fly.eaten = false;
  if (fly.auto)
    Object.assign(fly, { x: e.x, y: e.y, vx: -300, vy: -260, goal: null });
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

hit.addEventListener('click', () => {
  void (performance.now() - chameleon.lastMeal > 5000 ? snap() : moveHouse());
});

export {
  chameleon,
  rig,
  wear,
  facing,
  eyeAt,
  lookOnce,
  settle,
  moveHouse,
  snap,
};
