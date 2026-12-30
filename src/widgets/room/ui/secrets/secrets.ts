import { $, $$, body } from '@widgets/room/lib/dom';
import { boxOf, wait } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import { beep, party } from '@widgets/room/lib/sound';
import state from '@widgets/room/model/state';
import todo from '@widgets/room/ui/todo/todo';
import { isInserting, showSecret } from '@widgets/room/ui/tv/disc';

const secrets = $$('.secret');
const slots = $$('#stickers i');
const stickers = $('#stickers');
let found = 0;

// a copy of the secret spins its way into its sticker slot on the TV
async function flyToSlot(secret: HTMLElement): Promise<void> {
  const index = Number(secret.dataset.secret);
  const from = boxOf(secret);
  const slot = boxOf(slots[index]!);
  const picture = $<HTMLImageElement>('img', secret);
  const sticker = picture.cloneNode() as HTMLImageElement;
  sticker.className = 'toast';
  sticker.style.cssText = `left:${from.box.left}px;top:${from.box.top}px;width:${from.width}px`;
  body.append(sticker);
  secret.classList.add('found');
  beep(520, { duration: 0.4, volume: 0.1, endFrequency: 1040 });
  const shrink = (slot.width * 0.8) / from.width;
  const move = `translate(${slot.x - from.x}px,${slot.y - from.y}px)`;
  if (!still) {
    await sticker.animate(
      [
        { transform: 'none' },
        { transform: 'scale(1.25) rotate(-8deg)', offset: 0.3 },
        { transform: `${move} scale(${shrink}) rotate(350deg)` },
      ],
      { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)' },
    ).finished;
  }
  sticker.remove();
  slots[index]!.classList.add('got');
}

async function collect(secret: HTMLElement): Promise<void> {
  if (secret.classList.contains('found')) return;
  await flyToSlot(secret);
  found++;
  const total = secrets.length;
  $('#todo-s').textContent = `${found}/${total}`;
  stickers.setAttribute('aria-label', `Stickers: ${found} of ${total} found`);
  if (found < total) return;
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

function initSecrets(): void {
  secrets.forEach((secret) =>
    secret.addEventListener('click', () => void collect(secret)),
  );
  stickers.addEventListener('click', () => {
    if (state.unlocked && !isInserting()) showSecret();
  });
}

export default initSecrets;
