import { lookOnce } from './cham';
import { $$, body, fine, mid, still } from './dom';
import { fly } from './fly';

const ivies = $$<HTMLImageElement>('.ivy');
const LAND =
  '.todo-tab, .case, .fig, .lamp, .card a, .knob, .secret, .plant, #chamhit, .stickers.full';

if (fine && !still) body.classList.add('flycursor');

function parallax(e: PointerEvent): void {
  const x = (0.5 - e.clientX / innerWidth) * 9;
  const y = (0.5 - e.clientY / innerHeight) * 5;
  ivies.forEach((v) => (v.style.translate = `${x}px ${y}px`));
  lookOnce();
}

addEventListener(
  'pointermove',
  (e) => {
    if (body.classList.contains('loading')) return;
    if (e.pointerType === 'mouse') {
      Object.assign(fly, {
        auto: false,
        vx: e.clientX - fly.x,
        x: e.clientX,
        y: e.clientY,
      });
      if (!still) parallax(e);
    } else {
      fly.goal = {
        x: e.clientX,
        y: e.clientY - 26,
        until: performance.now() + 5000,
      };
    }
    const over = e.target instanceof Element && e.target.closest(LAND);
    fly.el.classList.toggle('land', Boolean(over));
  },
  { passive: true },
);

addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return;
  fly.auto = true;
  fly.goal = {
    x: e.clientX,
    y: e.clientY - 10,
    until: performance.now() + 5000,
  };
});

addEventListener('focusin', (e) => {
  if (!(e.target instanceof Element) || !e.target.matches(':focus-visible'))
    return;
  const m = mid(e.target);
  const goal = {
    x: m.b.left + m.w * 0.8,
    y: m.b.top + m.h * 0.25,
    until: performance.now() + 20000,
  };
  fly.auto = true;
  fly.goal = goal;
  if (!still) return;
  Object.assign(fly, { x: goal.x, y: goal.y });
  lookOnce();
});

export default ivies;
