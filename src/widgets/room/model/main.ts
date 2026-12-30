import './secrets';
import './touches';
import boot from './boot';
import { chameleon, eyeAt, facing, moveHouse, rig, settle, snap } from './cham';
import { mid, still } from './dom';
import { fly, place, steer } from './fly';
import { measure, redrawCord, setLamp } from './lamp';
import { currentChannel, cv, screenStep, tune } from './screen';
import { letters, signStep, sizeSign } from './sign';
import state from './state';

let last = performance.now();
let blinkAt = 2;
// seconds the firefly has spent within reach of the chameleon
let near = 0;

function lean(): void {
  const push = fly.auto ? fly.vx * 0.05 : fly.vx * 1.4;
  fly.tilt += (Math.max(-28, Math.min(28, push)) - fly.tilt) * 0.12;
  if (!fly.auto) fly.vx *= 0.85;
  if (still) fly.tilt = 0;
}

function watchFly(t: number): { distance: number; reach: number } {
  const e = eyeAt();
  const s = facing();
  const dx = fly.x - e.x;
  const dy = fly.y - e.y;
  const distance = Math.hypot(dx, dy);
  // with a disc in, a firefly far away loses the chameleon to the TV for a while
  if (currentChannel() >= 0 && distance > 620 * e.k * 1.4 && t % 9 < 5) {
    const q = mid(cv);
    rig.look((q.x - e.x) * s, q.y - e.y);
  } else rig.look(dx * s, dy);
  return { distance, reach: e.k };
}

function live(now: number, dt: number): void {
  const t = now / 1000;
  const { distance, reach } = watchFly(t);
  rig.pose(t);
  if (t > blinkAt && !chameleon.busy) {
    rig.blink(true);
    setTimeout(() => rig.blink(false), 110);
    blinkAt = t + 2 + Math.random() * 4;
  }
  const tease =
    !state.loading &&
    distance < 330 * reach &&
    distance > 40 * reach &&
    now - chameleon.lastMeal > 9000 &&
    !chameleon.busy &&
    !fly.eaten &&
    !document.querySelector(
      '.case:hover, .fig:hover, .card a:hover, .knob:hover',
    );
  near = tease ? near + dt : 0;
  if (near <= 1.3) return;
  near = 0;
  void snap();
}

function frame(now: number): void {
  // asked for first, so an error in one frame does not stop the loop
  requestAnimationFrame(frame);
  // the cursor follows every refresh, the rest is capped for fast screens
  if (now - last < 1000 / 75) {
    place();
    return;
  }
  const dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  if (fly.auto && !state.loading && !fly.eaten && !still) steer(dt, now / 1000);
  lean();
  place();
  signStep(dt, now);
  if (!still) live(now, dt);
  screenStep(dt, now / 1000);
}

addEventListener('resize', () => {
  measure();
  sizeSign();
  redrawCord();
  settle();
});

// a handle for poking at the room from the console
window.lizards = { letters, snap, moveHouse, tune, setLamp, fly };
requestAnimationFrame(frame);
void boot();
