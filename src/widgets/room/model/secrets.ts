import { isInserting, showSecret } from './disc';
import { $, $$, body, mid, still, wait } from './dom';
import { beep, party } from './sound';
import state from './state';
import todo from './todo';

const slots = $$('#stickers i');
const stickers = $('#stickers');
let found = 0;

async function flyToSlot(secret: HTMLElement): Promise<void> {
  const i = Number(secret.dataset.secret);
  const a = mid(secret);
  const z = mid(slots[i]!);
  const im = $<HTMLImageElement>('img', secret).cloneNode() as HTMLImageElement;
  im.className = 'toast';
  im.style.cssText = `left:${a.b.left}px;top:${a.b.top}px;width:${a.w}px`;
  body.append(im);
  secret.classList.add('found');
  beep(520, { d: 0.4, vol: 0.1, to: 1040 });
  const k = (z.w * 0.8) / a.w;
  if (!still) {
    await im.animate(
      [
        { transform: 'none' },
        { transform: 'scale(1.25) rotate(-8deg)', offset: 0.3 },
        {
          transform: `translate(${z.x - a.x}px,${z.y - a.y}px) scale(${k}) rotate(350deg)`,
        },
      ],
      { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)' },
    ).finished;
  }
  im.remove();
  slots[i]!.classList.add('got');
}

async function collect(secret: HTMLElement): Promise<void> {
  if (secret.classList.contains('found')) return;
  await flyToSlot(secret);
  found++;
  $('#todo-s').textContent = `${found}/3`;
  stickers.setAttribute('aria-label', `Stickers: ${found} of 3 found`);
  if (found < 3) return;
  todo('secrets');
  state.unlocked = true;
  stickers.classList.add('full');
  stickers.setAttribute('aria-label', 'Open channel 0');
  party(2600);
  await wait(900);
  // a disc still in the air would replace the channel on arrival
  while (isInserting()) await wait(100);
  showSecret();
}

$$('.secret').forEach((s) =>
  s.addEventListener('click', () => void collect(s)),
);
stickers.addEventListener('click', () => {
  if (state.unlocked && !isInserting()) showSecret();
});
