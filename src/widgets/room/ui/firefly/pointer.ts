import { $$, body } from '@widgets/room/lib/dom';
import { boxOf } from '@widgets/room/lib/effects';
import { fine, still } from '@widgets/room/lib/media';
import { lookOnce } from '@widgets/room/ui/chameleon/chameleon';
import { fly } from './firefly';

const ivies = $$<HTMLImageElement>('.ivy');
// where the firefly perches
const LANDING_SPOTS = [
  '.case',
  '.fig',
  '.card a',
  '.lamp',
  '.knob',
  '.stickers.full',
  '.todo-tab',
  '.plant',
  '.secret',
  '#chamhit',
].join(', ');

function parallax(e: PointerEvent): void {
  const x = (0.5 - e.clientX / innerWidth) * 9;
  const y = (0.5 - e.clientY / innerHeight) * 5;
  ivies.forEach((ivy) => (ivy.style.translate = `${x}px ${y}px`));
  lookOnce();
}

function initPointer(): void {
  if (fine && !still) body.classList.add('flycursor');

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
      const over =
        e.target instanceof Element && e.target.closest(LANDING_SPOTS);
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
    const { box, width, height } = boxOf(e.target);
    const goal = {
      x: box.left + width * 0.8,
      y: box.top + height * 0.25,
      until: performance.now() + 20000,
    };
    fly.auto = true;
    fly.goal = goal;
    if (!still) return;
    Object.assign(fly, { x: goal.x, y: goal.y });
    lookOnce();
  });
}

export { ivies, initPointer };
