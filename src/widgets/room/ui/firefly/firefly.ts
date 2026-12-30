import { $ } from '@widgets/room/lib/dom';
import { boxOf } from '@widgets/room/lib/effects';
import { isNight } from '@widgets/room/model/state';
import cases from '@widgets/room/ui/cases/cases';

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

// wobble is in pixels, pull draws the firefly to the goal and drag slows it down
const LOOSE_FLIGHT = { wobble: 46, pull: 5, drag: 2.4 };
const CLOSE_FLIGHT = { wobble: 5, pull: 34, drag: 9 };

// picks something in the room to hover around for a few seconds
function wander(now: number): Goal {
  const spots = [
    $('#lamp'),
    cases[1],
    $('#tv'),
    $('#letters'),
    $('#figs a'),
    $('#plant'),
  ];
  const spot = boxOf(spots[(Math.random() * spots.length) | 0]!);
  const x = spot.x + (Math.random() - 0.5) * spot.width * 1.3;
  const y = spot.y + (Math.random() - 0.5) * spot.height;
  return { x, y, until: now + 2600 + Math.random() * 2600, loose: true };
}

function steer(dt: number, time: number): void {
  const now = performance.now();
  if (fly.goal && now > fly.goal.until) fly.goal = null;
  fly.goal ||= wander(now);
  const goal = fly.goal;
  const { wobble, pull, drag } = goal.loose ? LOOSE_FLIGHT : CLOSE_FLIGHT;
  const targetX = goal.x + Math.sin(time * 2.1) * wobble;
  const targetY = goal.y + Math.cos(time * 2.9) * wobble;
  fly.vx += ((targetX - fly.x) * pull - fly.vx * drag) * dt;
  fly.vy += ((targetY - fly.y) * pull - fly.vy * drag) * dt;
  fly.x += fly.vx * dt;
  fly.y += fly.vy * dt;
}

function place(): void {
  if (fly.eaten) return;
  fly.el.style.transform = `translate(${fly.x}px,${fly.y}px) rotate(${fly.tilt}deg)`;
  if (isNight()) dusk.style.transform = `translate(${fly.x}px,${fly.y}px)`;
}

export { fly, steer, place };
