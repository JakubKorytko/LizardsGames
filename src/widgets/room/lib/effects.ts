import { body } from './dom';
import { still } from './media';

// with reduced motion the pauses are cut short
const wait = (ms: number) =>
  new Promise<void>((done) => setTimeout(done, still ? Math.min(ms, 60) : ms));

// the middle and the size of an element on screen
function boxOf(el: Element) {
  const box = el.getBoundingClientRect();
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    width: box.width,
    height: box.height,
    box,
  };
}

// removing and re-adding a class replays its css animation
function restartAnimation(el: HTMLElement, className: string): void {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

// a short lived bit of scenery such as a leaf or a drop, the caller removes it
function addParticle(className: string, x: number, y: number): HTMLElement {
  const el = document.createElement('i');
  el.className = className;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  body.append(el);
  return el;
}

export { wait, boxOf, restartAnimation, addParticle };
