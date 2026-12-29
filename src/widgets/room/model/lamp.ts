import { $, $$, body, isNight, still, wait } from './dom';
import { place } from './fly';
import { beep } from './sound';
import { todo } from './todo';

const lamp = $('#lamp');
const plug = $<SVGGElement>('#plug');
const socket = $<SVGGElement>('#socket');
const wires = $$<SVGPathElement>('.cord path:not(.pins)');
const dusk = $('#nightfall');
// 0 is seated in the socket, 1 is pulled out and hanging
let pulled = 0;
let plugging = false;

function measure(): void {
  dusk.style.setProperty(
    '--fr',
    `${Math.max(105, Math.min(300, innerWidth * 0.13))}px`,
  );
}

function setLamp(on: boolean): void {
  body.classList.toggle('night', !on);
  lamp.setAttribute('aria-pressed', String(on));
  lamp.setAttribute('aria-label', on ? 'Turn lamp off' : 'Turn lamp on');
  measure();
  place();
}

function cord(p: number): void {
  pulled = p;
  const css = getComputedStyle(lamp);
  const sx = Number(css.getPropertyValue('--sx'));
  const sy = Number(css.getPropertyValue('--sy'));
  const x = sx - 20 * p;
  const y = sy + 62 * p;
  const a = 38 * p;
  const rad = (a * Math.PI) / 180;
  const ex = x - 24 * Math.sin(rad);
  const ey = y + 24 * Math.cos(rad);
  socket.setAttribute('transform', `translate(${sx} ${sy})`);
  plug.setAttribute('transform', `translate(${x} ${y}) rotate(${a})`);
  const d = `M168 274C${sx + 46} 282 ${sx + 38} 340 ${sx + 36} ${(274 + ey) / 2}S ${ex + 10} ${ey + 74} ${ex} ${ey}`;
  for (const w of wires) w.setAttribute('d', d);
}

const redrawCord = () => cord(pulled);

function pull(to: number, ms: number): Promise<void> {
  return new Promise((done) => {
    if (still) {
      cord(to);
      done();
      return;
    }
    const from = pulled;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const back = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
      cord(from + (to - from) * back);
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
}

async function toggle(): Promise<void> {
  if (plugging) return;
  if (!isNight()) todo('power');
  plugging = true;
  if (isNight()) {
    await pull(0, 260);
    setLamp(true);
    beep(900, { d: 0.05, type: 'square', vol: 0.08 });
  } else {
    const out = pull(1, 420);
    await wait(still ? 0 : 90);
    setLamp(false);
    beep(500, { d: 0.05, type: 'square', vol: 0.08 });
    await out;
  }
  plugging = false;
}

cord(0);
lamp.addEventListener('click', () => void toggle());

export { lamp, setLamp, measure, redrawCord };
