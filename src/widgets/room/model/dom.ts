const $ = <T extends Element = HTMLElement>(
  selector: string,
  from: ParentNode = document,
): T => from.querySelector<T>(selector)!;
const $$ = <T extends Element = HTMLElement>(selector: string): T[] => [
  ...document.querySelectorAll<T>(selector),
];

const body = document.body;
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const portrait = () => matchMedia('(max-aspect-ratio: 74/100)').matches;
const isNight = () => body.classList.contains('night');

const wait = (ms: number) =>
  new Promise<void>((done) => setTimeout(done, still ? Math.min(ms, 60) : ms));

function mid(el: Element) {
  const b = el.getBoundingClientRect();
  return {
    x: b.left + b.width / 2,
    y: b.top + b.height / 2,
    w: b.width,
    h: b.height,
    b,
  };
}

// removing and re-adding a class replays its css animation
function replay(el: HTMLElement, name: string): void {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}

function fleck(className: string, x: number, y: number): HTMLElement {
  const el = document.createElement('i');
  el.className = className;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  body.append(el);
  return el;
}

export {
  $,
  $$,
  body,
  root,
  still,
  fine,
  portrait,
  isNight,
  wait,
  mid,
  replay,
  fleck,
};
