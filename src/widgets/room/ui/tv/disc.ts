import { $ } from '@widgets/room/lib/dom';
import { boxOf, wait } from '@widgets/room/lib/effects';
import { still } from '@widgets/room/lib/media';
import { beep, toggleSound } from '@widgets/room/lib/sound';
import state from '@widgets/room/model/state';
import cases from '@widgets/room/ui/cases/cases';
import todo from '@widgets/room/ui/todo/todo';
import { SECRET, currentChannel, tune } from './screen';

interface Spot {
  x: number;
  y: number;
}

interface Pose {
  scaleX: number;
  scaleY: number;
  rotate?: number;
}

let inserting = false;
let knobAngle = 0;
// widths the case and the disc are drawn at in the CSS, before scaling
const CASE_WIDTH = 215;
const DISC_RADIUS = 84;

const isInserting = () => inserting;
const ejecting = () => cases.some((gameCase) => gameCase.dataset.back);

// places a disc so that its middle lands on the given spot
function discAt(radius: number, to: Spot, { scaleX, scaleY, rotate }: Pose) {
  const spin = rotate === undefined ? '' : ` rotate(${rotate}deg)`;
  return `translate(${to.x - radius}px,${to.y - radius}px) scale(${scaleX},${scaleY})${spin}`;
}

// The disc leaving the TV is a copy, so it can cross paths with the one going in.
async function eject(index: number): Promise<void> {
  // eject also gets called for an empty TV
  const gameCase: HTMLButtonElement | undefined = cases.find(
    (_, i) => i === index,
  );
  if (still || !gameCase || gameCase.dataset.back) return;
  gameCase.dataset.back = '1';
  gameCase.classList.add('out', 'active', 'returning');
  const disc = $('#disc').cloneNode() as HTMLElement;
  const slot = boxOf($('#slot'));
  disc.removeAttribute('id');
  $('#disc').after(disc);
  const scale = gameCase.offsetWidth / CASE_WIDTH;
  const radius = DISC_RADIUS * scale;
  // the disc seen edge on, nearly as wide as the slot
  const inSlot = (slot.width * 0.92) / (2 * radius);
  disc.style.setProperty('--cs', `${scale}px`);
  const above = { x: slot.x, y: slot.y - radius * 1.4 };
  const whole = { scaleX: 1, scaleY: 1 };
  beep(500, { duration: 0.1, type: 'square', volume: 0.05, endFrequency: 300 });
  await disc.animate(
    [
      {
        opacity: 1,
        transform: discAt(radius, slot, { scaleX: inSlot, scaleY: 0.05 }),
      },
      { opacity: 1, transform: discAt(radius, above, whole) },
    ],
    { duration: 280, easing: 'ease-out', fill: 'forwards' },
  ).finished;
  const tray = boxOf($('.cd', gameCase));
  const inCase = tray.width / (2 * radius);
  await disc.animate(
    [
      { opacity: 1, transform: discAt(radius, above, whole) },
      {
        opacity: 1,
        transform: discAt(radius, tray, { scaleX: inCase, scaleY: inCase }),
      },
    ],
    { duration: 340, easing: 'ease-in-out', fill: 'forwards' },
  ).finished;
  if (currentChannel() !== index) gameCase.classList.remove('out');
  disc.remove();
  await wait(120);
  gameCase.classList.remove('active', 'returning');
  delete gameCase.dataset.back;
}

// lifts off the case, spins across the room and slides into the slot
function discFlight(tray: ReturnType<typeof boxOf>, scale: number): Keyframe[] {
  const slot = boxOf($('#slot'));
  const radius = DISC_RADIUS * scale;
  const inSlot = (slot.width * 0.92) / (2 * radius);
  const top = Math.max(
    radius * 0.7,
    Math.min(tray.y, slot.y) - tray.height * 1.1,
  );
  const lifted = { x: tray.x, y: tray.y - tray.height * 0.45 };
  const halfway = { x: (tray.x + slot.x) / 2, y: top };
  const above = { x: slot.x, y: slot.y - 6 * scale };
  const at = (to: Spot, pose: Pose) => discAt(radius, to, pose);
  const flat = { scaleX: 1, scaleY: 1, rotate: 0 };
  return [
    { opacity: 1, transform: at(tray, flat), easing: 'ease-in-out' },
    {
      opacity: 1,
      offset: 0.24,
      transform: at(lifted, { scaleX: 1.12, scaleY: 1.12, rotate: 30 }),
      easing: 'ease-in',
    },
    {
      opacity: 1,
      offset: 0.57,
      transform: at(halfway, { scaleX: 1.1, scaleY: 1.1, rotate: 420 }),
      easing: 'ease-in',
    },
    {
      opacity: 1,
      offset: 0.87,
      transform: at(above, { scaleX: inSlot, scaleY: 0.12, rotate: 720 }),
    },
    {
      opacity: 1,
      transform: at(slot, { scaleX: inSlot * 0.9, scaleY: 0.01, rotate: 720 }),
    },
  ];
}

async function flyDisc(gameCase: HTMLElement): Promise<void> {
  const disc = $('#disc');
  gameCase.classList.add('active');
  beep(300, { duration: 0.1, type: 'square', volume: 0.05, endFrequency: 500 });
  // the case opens first
  await wait(750);
  const tray = boxOf($('.cd', gameCase));
  const scale = tray.width / (2 * DISC_RADIUS);
  disc.style.setProperty('--cs', `${scale}px`);
  const animation = disc.animate(discFlight(tray, scale), { duration: 1250 });
  gameCase.classList.add('out');
  setTimeout(() => gameCase.classList.remove('active'), 560);
  await animation.finished;
  beep(120, { duration: 0.15, type: 'square', volume: 0.08, endFrequency: 70 });
}

async function insert(index: number): Promise<void> {
  if (inserting) return;
  if (ejecting()) {
    // the click waits for the disc on its way back
    inserting = true;
    while (ejecting()) await wait(50);
    inserting = false;
  }
  const old = currentChannel();
  if (index === old) {
    tune(-1);
    await eject(old);
    return;
  }
  if (old >= 0) {
    inserting = true;
    tune(-1);
    await eject(old);
    await wait(180);
  }
  inserting = true;
  if (!still) await flyDisc(cases[index]!);
  inserting = false;
  tune(index);
  todo('play');
}

function showSecret(): void {
  const old = currentChannel();
  tune(SECRET);
  void eject(old);
}

function initDisc(): void {
  cases.forEach((gameCase, i) =>
    gameCase.addEventListener('click', () => void insert(i)),
  );

  const channelKnob = $('#k-ch');
  const soundKnob = $('#k-snd');

  channelKnob.addEventListener('click', () => {
    if (inserting || ejecting()) return;
    knobAngle += 72;
    channelKnob.style.rotate = `${knobAngle}deg`;
    const old = currentChannel();
    const next =
      old + 1 > (state.unlocked ? SECRET : SECRET - 1) ? -1 : old + 1;
    if (next >= 0 && next < SECRET) {
      void insert(next);
      return;
    }
    tune(next);
    void eject(old);
  });

  soundKnob.addEventListener('click', () => {
    soundKnob.setAttribute('aria-pressed', String(toggleSound()));
    beep(700, { duration: 0.15 });
  });
}

export { initDisc, isInserting, showSecret };
