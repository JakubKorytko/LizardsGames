import { $, $$, body } from '@widgets/room/lib/dom';
import { wait } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import { beep } from '@widgets/room/lib/sound';
import { isNight } from '@widgets/room/model/state';
import { place } from '@widgets/room/ui/firefly/firefly';
import todo from '@widgets/room/ui/todo/todo';

// where the wire comes out of the lamp, in the units of the cord drawing
const WIRE_START = { x: 168, y: 274 };
// from the middle of the plug to where the wire enters it
const PLUG_LENGTH = 24;

const lamp = $('#lamp');
const plug = $<SVGGElement>('#plug');
const socket = $<SVGGElement>('#socket');
const wires = $$<SVGPathElement>('.cord path:not(.pins)');
const dusk = $('#nightfall');
// 0 is seated in the socket, 1 is pulled out and hanging
let pulled = 0;
let plugging = false;

// the circle of light the firefly carries at night grows with the window
function sizeFlyLight(): void {
  const radius = Math.max(105, Math.min(300, innerWidth * 0.13));
  dusk.style.setProperty('--fr', `${radius}px`);
}

function setLamp(on: boolean): void {
  body.classList.toggle('night', !on);
  lamp.setAttribute('aria-pressed', String(on));
  lamp.setAttribute('aria-label', on ? 'Turn lamp off' : 'Turn lamp on');
  sizeFlyLight();
  place();
}

function drawCord(amount: number): void {
  pulled = amount;
  const style = getComputedStyle(lamp);
  const seat = {
    x: Number(style.getPropertyValue('--sx')),
    y: Number(style.getPropertyValue('--sy')),
  };
  // the plug comes out leftwards, drops and tips over
  const at = { x: seat.x - 20 * amount, y: seat.y + 62 * amount };
  const angle = 38 * amount;
  const radians = (angle * Math.PI) / 180;
  const tail = {
    x: at.x - PLUG_LENGTH * Math.sin(radians),
    y: at.y + PLUG_LENGTH * Math.cos(radians),
  };

  socket.setAttribute('transform', `translate(${seat.x} ${seat.y})`);
  plug.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${angle})`);

  // two curves from the lamp to the plug, sagging in between
  const path = [
    `M${WIRE_START.x} ${WIRE_START.y}`,
    `C${seat.x + 46} 282 ${seat.x + 38} 340 `,
    `${seat.x + 36} ${(WIRE_START.y + tail.y) / 2}`,
    `S ${tail.x + 10} ${tail.y + 74} ${tail.x} ${tail.y}`,
  ].join('');
  for (const wire of wires) wire.setAttribute('d', path);
}

const redrawCord = () => drawCord(pulled);

function pull(to: number, ms: number): Promise<void> {
  return new Promise((done) => {
    if (still) {
      drawCord(to);
      done();
      return;
    }
    const from = pulled;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / ms);
      const left = progress - 1;
      // goes a bit past the end and springs back
      const eased = 1 + 2.2 * left ** 3 + 1.2 * left ** 2;
      drawCord(from + (to - from) * eased);
      if (progress < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
}

const click = (frequency: number) =>
  beep(frequency, { duration: 0.05, type: 'square', volume: 0.08 });

async function toggle(): Promise<void> {
  if (plugging) return;
  if (!isNight()) todo('power');
  plugging = true;
  if (isNight()) {
    await pull(0, 260);
    setLamp(true);
    click(900);
  } else {
    const out = pull(1, 420);
    // the light dies just after the pins leave the socket
    await wait(still ? 0 : 90);
    setLamp(false);
    click(500);
    await out;
  }
  plugging = false;
}

function initLamp(): void {
  drawCord(0);
  lamp.addEventListener('click', () => void toggle());
}

export { lamp, initLamp, setLamp, sizeFlyLight, redrawCord };
