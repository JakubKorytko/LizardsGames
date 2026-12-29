// Draws the mascot. One body SVG for the lit room, one line-only SVG that sits above the darkness.
(() => {
  // eye, mouth and tail root are spots in the drawing, in viewBox units
  const EYE = [89, 133], ROOT = [335, 264], GROUND = 300;
  const layer = (name, cls = '') => `<image class="${cls}" href="/room/${name}.webp" x="5" y="3" width="430" height="351"/>`;
  const pupil = `<g class="pupil"><ellipse rx="13" ry="15" fill="#1c1013"/><circle cx="-4" cy="-6" r="4.5" fill="#fff"/></g>`;
  const lid = (fill) => `<g class="eyelid"><circle r="33" fill="${fill}" stroke="#1c1013" stroke-width="3"/><path d="M-27,4 Q0,17 27,4" stroke="#1c1013" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;

  window.drawChameleon = (body, glow) => {
    body.innerHTML = `<svg viewBox="0 0 440 400">
      <defs><radialGradient id="full"><stop offset=".2" stop-color="#f6ff9a"/><stop offset="1" stop-color="#f6ff9a" stop-opacity="0"/></radialGradient></defs>
      <g class="skin"><g class="tailg">${layer('cham-tail')}</g></g>
      <g class="breath"><g class="skin">${layer('cham-body')}</g>
        <ellipse class="belly" cx="235" cy="220" rx="80" ry="65" fill="url(#full)"/>
        <ellipse class="gape" cx="24" cy="194" rx="17" ry="9" fill="#5a0f1c" stroke="#1c1013" stroke-width="3"/>
        <g transform="translate(${EYE})">${pupil}<g class="skin">${lid('#78a84c')}</g></g>
      </g>
    </svg>`;
    glow.innerHTML = `<svg viewBox="0 0 440 400">
      <g class="skin bio"><g class="tailg">${layer('cham-tail-glow')}</g></g>
      <g class="breath"><g class="skin bio">${layer('cham-body-glow')}</g>
        <ellipse class="belly" cx="235" cy="220" rx="80" ry="65" fill="url(#full)"/>
        <ellipse class="gape" cx="24" cy="194" rx="17" ry="9" fill="#0a0d08" stroke="#e9ffb0" stroke-width="3"/>
        <g transform="translate(${EYE})" class="nighteye"><circle r="30" fill="#e9ffb0"/>${pupil}${lid('#0a0d08')}</g>
      </g></svg>`;

    const els = [body, glow];
    const all = (s) => els.flatMap((e) => [...e.querySelectorAll(s)]);
    const pupils = all('.pupil'), lids = all('.eyelid'), tails = all('.tailg'), breaths = all('.breath');

    function pose(t) {
      const swing = (Math.sin(t * 1.3) * 4 + Math.sin(t * 0.47) * 2).toFixed(2);
      tails.forEach((g) => g.setAttribute('transform', `rotate(${swing} ${ROOT})`));
      const rise = 1 + Math.sin(t * 2.1) * 0.011;
      breaths.forEach((g) => g.setAttribute('transform', `translate(0 ${(GROUND * (1 - rise)).toFixed(2)}) scale(1 ${rise.toFixed(4)})`));
    }
    function look(dx, dy) {
      const n = Math.hypot(dx, dy) || 1, r = Math.min(13, n / 14);
      pupils.forEach((p) => p.setAttribute('transform', `translate(${(dx / n) * r} ${(dy / n) * r})`));
    }
    const blink = (shut) => lids.forEach((l) => (l.style.transform = shut ? 'scaleY(1)' : 'scaleY(0)'));
    blink(false); pose(0);
    return { pose, look, blink };
  };
})();
