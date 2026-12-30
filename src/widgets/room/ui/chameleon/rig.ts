// Moves the parts of the mascot, which is drawn twice: for the lit room and for the dark.

interface Rig {
  pose: (time: number) => void;
  look: (dx: number, dy: number) => void;
  blink: (shut: boolean) => void;
}

// eye and tail root are spots in the drawing, in viewBox units
const VIEW = [440, 400] as const;
const EYE = [89, 133] as const;
const MOUTH = [20, 194] as const;
const TAIL_ROOT = [335, 264];
const GROUND = 300;
// how far a pupil can leave the middle of the eye
const PUPIL_REACH = 13;

function rigChameleon(body: HTMLElement, glow: HTMLElement): Rig {
  const all = <T extends SVGElement>(selector: string) =>
    [body, glow].flatMap((drawing) => [
      ...drawing.querySelectorAll<T>(selector),
    ]);
  const pupils = all('.pupil');
  const lids = all('.eyelid');
  const tails = all('.tailg');
  const breaths = all('.breath');

  // the tail swings and the body breathes
  function pose(time: number): void {
    const swing = Math.sin(time * 1.3) * 4 + Math.sin(time * 0.47) * 2;
    const turn = `rotate(${swing.toFixed(2)} ${TAIL_ROOT.join(',')})`;
    tails.forEach((tail) => tail.setAttribute('transform', turn));

    const rise = 1 + Math.sin(time * 2.1) * 0.011;
    // keeps the feet on the ground while the height changes
    const shift = (GROUND * (1 - rise)).toFixed(2);
    const breath = `translate(0 ${shift}) scale(1 ${rise.toFixed(4)})`;
    breaths.forEach((part) => part.setAttribute('transform', breath));
  }

  // dx and dy point from the eye to what it watches
  function look(dx: number, dy: number): void {
    const distance = Math.hypot(dx, dy) || 1;
    const reach = Math.min(PUPIL_REACH, distance / 14);
    const x = (dx / distance) * reach;
    const y = (dy / distance) * reach;
    pupils.forEach((pupil) =>
      pupil.setAttribute('transform', `translate(${x} ${y})`),
    );
  }

  const blink = (shut: boolean) =>
    lids.forEach(
      (lid) => (lid.style.transform = shut ? 'scaleY(1)' : 'scaleY(0)'),
    );

  blink(false);
  pose(0);
  return { pose, look, blink };
}

export { rigChameleon, VIEW, EYE, MOUTH };
