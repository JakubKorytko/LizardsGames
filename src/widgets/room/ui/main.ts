import { boxOf } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import state from '@widgets/room/model/state';
import {
  chameleon,
  eyeAt,
  facing,
  initChameleon,
  moveHouse,
  rig,
  settle,
  snap,
} from '@widgets/room/ui/chameleon/chameleon';
import initColors from '@widgets/room/ui/chameleon/colors';
import { fly, place, steer } from '@widgets/room/ui/firefly/firefly';
import { initPointer } from '@widgets/room/ui/firefly/pointer';
import {
  initLamp,
  redrawCord,
  setLamp,
  sizeFlyLight,
} from '@widgets/room/ui/lamp/lamp';
import initIvy from '@widgets/room/ui/plants/ivy';
import initPlant from '@widgets/room/ui/plants/plant';
import initSecrets from '@widgets/room/ui/secrets/secrets';
import { letters, signStep, resizeSign } from '@widgets/room/ui/sign/sign';
import { initTodo } from '@widgets/room/ui/todo/todo';
import { initDisc } from '@widgets/room/ui/tv/disc';
import {
  currentChannel,
  initScreen,
  screenStep,
  tune,
  tvCanvas,
} from '@widgets/room/ui/tv/screen';
import boot from './boot';

const MAX_FPS = 75;
// seconds the firefly has to stay close before the chameleon strikes
const TEASE_SECONDS = 1.3;
const MEAL_PAUSE_MS = 9000;
// while one of these is pointed at, the chameleon leaves the firefly alone
const BUSY_SPOTS = '.case:hover, .fig:hover, .card a:hover, .knob:hover';

let lastFrame = performance.now();
let blinkAt = 2;
// seconds the firefly has spent within reach of the chameleon
let teasing = 0;

// the firefly tips into the direction it flies
function lean(): void {
  const push = fly.auto ? fly.vx * 0.05 : fly.vx * 1.4;
  fly.tilt += (Math.max(-28, Math.min(28, push)) - fly.tilt) * 0.12;
  if (!fly.auto) fly.vx *= 0.85;
  if (still) fly.tilt = 0;
}

function watchFly(time: number): { distance: number; reach: number } {
  const eye = eyeAt();
  const side = facing();
  const dx = fly.x - eye.x;
  const dy = fly.y - eye.y;
  const distance = Math.hypot(dx, dy);
  // with a disc in, a firefly far away loses the chameleon to the TV for a while
  const farAway = distance > 620 * eye.scale * 1.4;
  if (currentChannel() >= 0 && farAway && time % 9 < 5) {
    const tv = boxOf(tvCanvas);
    rig.look((tv.x - eye.x) * side, tv.y - eye.y);
  } else rig.look(dx * side, dy);
  return { distance, reach: eye.scale };
}

function blinkSometimes(time: number): void {
  if (time <= blinkAt || chameleon.busy) return;
  rig.blink(true);
  setTimeout(() => rig.blink(false), 110);
  blinkAt = time + 2 + Math.random() * 4;
}

function isTeasing(now: number, distance: number, reach: number): boolean {
  return (
    !state.loading &&
    distance < 330 * reach &&
    distance > 40 * reach &&
    now - chameleon.lastMeal > MEAL_PAUSE_MS &&
    !chameleon.busy &&
    !fly.eaten &&
    !document.querySelector(BUSY_SPOTS)
  );
}

function live(now: number, dt: number): void {
  const time = now / 1000;
  const { distance, reach } = watchFly(time);
  rig.pose(time);
  blinkSometimes(time);
  teasing = isTeasing(now, distance, reach) ? teasing + dt : 0;
  if (teasing <= TEASE_SECONDS) return;
  teasing = 0;
  void snap();
}

function frame(now: number): void {
  // asked for first, so an error in one frame does not stop the loop
  requestAnimationFrame(frame);
  // the cursor follows every refresh, the rest is capped for fast screens
  if (now - lastFrame < 1000 / MAX_FPS) {
    place();
    return;
  }
  const dt = Math.min(0.04, (now - lastFrame) / 1000);
  lastFrame = now;
  if (fly.auto && !state.loading && !fly.eaten && !still) steer(dt, now / 1000);
  lean();
  place();
  signStep(dt, now);
  if (!still) live(now, dt);
  screenStep(dt, now / 1000);
}

addEventListener('resize', () => {
  sizeFlyLight();
  resizeSign();
  redrawCord();
  settle();
});

// everything in the room that reacts to the visitor
initPointer();
initChameleon();
initLamp();
initScreen();
initDisc();
initColors();
initIvy();
initPlant();
initSecrets();
initTodo();

// a handle for poking at the room from the console
window.lizards = { letters, snap, moveHouse, tune, setLamp, fly };
requestAnimationFrame(frame);
void boot();
