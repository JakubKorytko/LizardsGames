import { $$ } from '@widgets/room/lib/dom';
import { addParticle } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import { beep } from '@widgets/room/lib/sound';
import state from '@widgets/room/model/state';
import todo from '@widgets/room/ui/todo/todo';

const ivies = $$<HTMLImageElement>('.ivy');
const LEAVES_PER_SHAKE = 5;
// below this alpha the ivy drawing counts as a gap between leaves
const SOLID_ALPHA = 128;

// random offset of up to half the spread in either direction
const scatter = (spread: number) => (Math.random() - 0.5) * spread;

function dropLeaf(x: number, y: number, order: number): void {
  const leaf = addParticle('leaf', x + scatter(50), y + scatter(30));
  const drift = scatter(170);
  const height = Math.min(
    innerHeight - y,
    innerHeight * (0.3 + Math.random() * 0.35),
  );
  const at = (across: number, down: number, turn: number) =>
    `translate(${across}px,${height * down}px) rotate(${turn}deg)`;
  const fall = leaf.animate(
    [
      { transform: 'none' },
      { transform: at(drift, 0.5, 200) },
      { transform: at(-drift / 3, 0.9, 340), opacity: 1, offset: 0.85 },
      { transform: at(-drift / 3, 1, 380), opacity: 0 },
    ],
    {
      duration: 1800 + order * 260,
      easing: 'ease-in-out',
      fill: 'forwards',
    },
  );
  void fall.finished.then(() => leaf.remove());
}

// the ivy lets pointers through, so a click counts when it lands on a drawn leaf
const masks = new Map<HTMLImageElement, CanvasRenderingContext2D>();

function maskOf(ivy: HTMLImageElement): CanvasRenderingContext2D {
  const known = masks.get(ivy);
  if (known) return known;
  const canvas = document.createElement('canvas');
  canvas.width = ivy.naturalWidth;
  canvas.height = ivy.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(ivy, 0, 0);
  masks.set(ivy, ctx);
  return ctx;
}

function hitsLeaf(ivy: HTMLImageElement, x: number, y: number): boolean {
  const box = ivy.getBoundingClientRect();
  // position inside the picture, from 0 to 1
  const across = (x - box.left) / box.width;
  const down = (y - box.top) / box.height;
  const outside = across < 0 || across >= 1 || down < 0 || down >= 1;
  if (outside || !ivy.naturalWidth) return false;
  const pixel = maskOf(ivy).getImageData(
    across * ivy.naturalWidth,
    down * ivy.naturalHeight,
    1,
    1,
  );
  return pixel.data[3]! > SOLID_ALPHA;
}

function shake(ivy: HTMLImageElement): void {
  ivy.animate(
    [
      { transform: 'none' },
      { transform: 'rotate(.8deg)' },
      { transform: 'rotate(-.6deg)' },
      { transform: 'none' },
    ],
    { duration: 600, easing: 'ease-out' },
  );
}

function onLeafClick(e: MouseEvent): void {
  if (state.loading || (e.target as Element).closest('button, a, .todo'))
    return;
  const ivy = ivies.find((leaves) => hitsLeaf(leaves, e.clientX, e.clientY));
  if (!ivy) return;
  beep(900, { duration: 0.18, volume: 0.05, endFrequency: 320 });
  todo('ivy');
  if (still) return;
  shake(ivy);
  for (let i = 0; i < LEAVES_PER_SHAKE; i++) dropLeaf(e.clientX, e.clientY, i);
}

// the vines shift a little against the pointer, which gives the room depth
function parallax(e: PointerEvent): void {
  const x = (0.5 - e.clientX / innerWidth) * 9;
  const y = (0.5 - e.clientY / innerHeight) * 5;
  ivies.forEach((ivy) => (ivy.style.translate = `${x}px ${y}px`));
}

const initIvy = () => addEventListener('click', onLeafClick);

export { initIvy, parallax };
