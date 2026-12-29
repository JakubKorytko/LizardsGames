import { cases } from './build';
import { $, isNight, mid } from './dom';

interface Goal {
  x: number;
  y: number;
  until: number;
  // a wandering goal is circled widely, a pointed one is held closely
  loose?: boolean;
}

// the firefly is the cursor, the torch and the loading bar
const fly = {
  el: $('#fly'),
  x: innerWidth * 0.5,
  y: innerHeight * 0.5,
  vx: 0,
  vy: 0,
  auto: true,
  goal: null as Goal | null,
  eaten: false,
  tilt: 0,
};

const dusk = $('#nightfall');

function wander(now: number): Goal {
  const spots = [
    $('#lamp'),
    cases[1],
    $('#tv'),
    $('#letters'),
    $('#figs a'),
    $('#plant'),
  ];
  const m = mid(spots[(Math.random() * spots.length) | 0]!);
  const x = m.x + (Math.random() - 0.5) * m.w * 1.3;
  const y = m.y + (Math.random() - 0.5) * m.h;
  return { x, y, until: now + 2600 + Math.random() * 2600, loose: true };
}

function steer(dt: number, t: number): void {
  const now = performance.now();
  if (fly.goal && now > fly.goal.until) fly.goal = null;
  fly.goal ||= wander(now);
  const g = fly.goal;
  const [wobble, k, d] = g.loose ? [46, 5, 2.4] : [5, 34, 9];
  const tx = g.x + Math.sin(t * 2.1) * wobble;
  const ty = g.y + Math.cos(t * 2.9) * wobble;
  fly.vx += ((tx - fly.x) * k - fly.vx * d) * dt;
  fly.vy += ((ty - fly.y) * k - fly.vy * d) * dt;
  fly.x += fly.vx * dt;
  fly.y += fly.vy * dt;
}

function place(): void {
  if (fly.eaten) return;
  fly.el.style.transform = `translate(${fly.x}px,${fly.y}px) rotate(${fly.tilt}deg)`;
  if (isNight()) dusk.style.transform = `translate(${fly.x}px,${fly.y}px)`;
}

export { fly, steer, place };
