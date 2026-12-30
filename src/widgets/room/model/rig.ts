// Draws the mascot. One body SVG for the lit room, one line-only SVG that sits above the darkness.

interface Rig {
  pose: (t: number) => void;
  look: (dx: number, dy: number) => void;
  blink: (shut: boolean) => void;
}

// eye and tail root are spots in the drawing, in viewBox units
const VIEW = [440, 400] as const;
const EYE = [89, 133] as const;
const MOUTH = [20, 194] as const;
const ROOT = [335, 264];
const GROUND = 300;

const layer = (name: string) =>
  `<image href="/room/chameleon/${name}.webp" x="5" y="3" width="430" height="351"/>`;
const pupil = `<g class="pupil"><ellipse rx="13" ry="15" fill="#1c1013"/><circle cx="-4" cy="-6" r="4.5" fill="#fff"/></g>`;
const lid = (fill: string) =>
  `<g class="eyelid"><circle r="33" fill="${fill}" stroke="#1c1013" stroke-width="3"/><path d="M-27,4 Q0,17 27,4" stroke="#1c1013" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;

function drawChameleon(body: HTMLElement, glow: HTMLElement): Rig {
  body.innerHTML = `<svg viewBox="0 0 440 400">
    <defs><radialGradient id="full"><stop offset=".2" stop-color="#f6ff9a"/><stop offset="1" stop-color="#f6ff9a" stop-opacity="0"/></radialGradient></defs>
    <g class="skin"><g class="tailg">${layer('cham-tail')}</g></g>
    <g class="breath"><g class="skin">${layer('cham-body')}</g>
      <ellipse class="belly" cx="235" cy="220" rx="80" ry="65" fill="url(#full)"/>
      <ellipse class="gape" cx="24" cy="194" rx="17" ry="9" fill="#5a0f1c" stroke="#1c1013" stroke-width="3"/>
      <g transform="translate(${EYE.join(',')})">${pupil}<g class="skin">${lid('#78a84c')}</g></g>
    </g>
  </svg>`;
  glow.innerHTML = `<svg viewBox="0 0 440 400">
    <g class="skin bio"><g class="tailg">${layer('cham-tail-glow')}</g></g>
    <g class="breath"><g class="skin bio">${layer('cham-body-glow')}</g>
      <ellipse class="belly" cx="235" cy="220" rx="80" ry="65" fill="url(#full)"/>
      <ellipse class="gape" cx="24" cy="194" rx="17" ry="9" fill="#0a0d08" stroke="#e9ffb0" stroke-width="3"/>
      <g transform="translate(${EYE.join(',')})" class="nighteye"><circle r="30" fill="#e9ffb0"/>${pupil}${lid('#0a0d08')}</g>
    </g></svg>`;

  const all = <T extends SVGElement>(selector: string) =>
    [body, glow].flatMap((el) => [...el.querySelectorAll<T>(selector)]);
  const pupils = all('.pupil');
  const lids = all('.eyelid');
  const tails = all('.tailg');
  const breaths = all('.breath');

  function pose(t: number): void {
    const swing = (Math.sin(t * 1.3) * 4 + Math.sin(t * 0.47) * 2).toFixed(2);
    tails.forEach((g) =>
      g.setAttribute('transform', `rotate(${swing} ${ROOT.join(',')})`),
    );
    const rise = 1 + Math.sin(t * 2.1) * 0.011;
    const shift = (GROUND * (1 - rise)).toFixed(2);
    breaths.forEach((g) =>
      g.setAttribute(
        'transform',
        `translate(0 ${shift}) scale(1 ${rise.toFixed(4)})`,
      ),
    );
  }

  function look(dx: number, dy: number): void {
    const n = Math.hypot(dx, dy) || 1;
    const r = Math.min(13, n / 14);
    pupils.forEach((p) =>
      p.setAttribute('transform', `translate(${(dx / n) * r} ${(dy / n) * r})`),
    );
  }

  const blink = (shut: boolean) =>
    lids.forEach((l) => (l.style.transform = shut ? 'scaleY(1)' : 'scaleY(0)'));

  blink(false);
  pose(0);
  return { pose, look, blink };
}

export { drawChameleon, VIEW, EYE, MOUTH };
