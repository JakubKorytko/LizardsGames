// Draws the mascot. One body SVG for the lit room, one line-only SVG that sits above the darkness.
(() => {
  const BODY = 'M150,120 C182,80 246,66 292,104 C334,140 344,204 320,250 C300,286 240,302 195,292 C150,282 126,246 124,206 C123,168 130,142 150,120 Z';
  const HEAD = 'M38,180 C42,152 64,132 88,110 C110,86 134,48 170,31 C184,26 193,36 191,52 C187,92 192,122 180,152 C169,186 140,209 104,212 C74,214 44,207 37,193 C35,189 37,184 38,180 Z';
  const BANDS = ['M196,84 C178,130 180,196 200,262', 'M234,76 C222,130 226,190 246,232', 'M270,88 C266,130 274,176 294,208', 'M304,118 C306,146 314,176 326,204'];

  function crest() {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M190,88 C230,70 268,78 296,108 C328,142 340,196 324,240');
    const n = 15, len = p.getTotalLength();
    let out = '';
    for (let i = 0; i < n; i++) {
      const q = p.getPointAtLength((i / (n - 1)) * len);
      out += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(8 - i * 0.28).toFixed(1)}"/>`;
    }
    return out;
  }

  const eye = (cls) => `
    <g class="${cls}"><g class="pupil"><circle r="19" fill="#0b0b0d"/><circle r="19" fill="none" stroke="var(--s)" stroke-width="2.5" opacity=".75"/>
    <circle cx="-6" cy="-7" r="6" fill="#fff"/><circle cx="6" cy="6" r="2.6" fill="#fff" opacity=".7"/></g><g class="eyelid"><circle r="33" fill="var(--c3)"/><path d="M-26,6 Q0,18 26,6" stroke="#0006" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;

  window.drawChameleon = (body, glow) => {
    body.innerHTML = `<svg viewBox="0 0 440 400"><defs>
      <linearGradient id="skin" x1="430" y1="330" x2="40" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0" style="stop-color:var(--c1)"/><stop offset=".34" style="stop-color:var(--c2)"/>
        <stop offset=".66" style="stop-color:var(--c3)"/><stop offset="1" style="stop-color:var(--c4)"/></linearGradient>
      <radialGradient id="turret" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
      <linearGradient id="pad" x2="0" y2="1"><stop stop-color="#4b4f56"/><stop offset="1" stop-color="#1b1d21"/></linearGradient>
      <radialGradient id="hi"><stop stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="lo"><stop offset=".3" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <radialGradient id="full"><stop offset=".2" stop-color="#f6ff9a"/><stop offset="1" stop-color="#f6ff9a" stop-opacity="0"/></radialGradient>
      <linearGradient id="under" x1=".35" y1="0" x2=".55" y2="1"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".58"/></linearGradient>
      <clipPath id="cb"><path d="${BODY}"/></clipPath><clipPath id="ch"><path d="${HEAD}"/></clipPath></defs>
      <ellipse class="shadow" cx="215" cy="302" rx="135" ry="11" fill="url(#lo)"/>
      <path class="tailp" fill="url(#skin)"/><path class="tailh" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>
      <path d="M150,226 C122,226 96,232 70,246" stroke="var(--c2)" stroke-width="25" stroke-linecap="round" fill="none"/>
      <g fill="var(--c2)">${crest()}</g>
      <path d="${BODY}" fill="url(#skin)"/>
      <g clip-path="url(#cb)">
        <g stroke="var(--s)" stroke-width="13" stroke-linecap="round" fill="none" opacity=".42">${BANDS.map((d) => `<path d="${d}"/>`).join('')}</g>
        <ellipse cx="226" cy="116" rx="98" ry="46" fill="url(#hi)" transform="rotate(8 226 116)"/>
        <path d="${BODY}" fill="url(#under)"/>
                <ellipse class="belly" cx="205" cy="225" rx="58" ry="56" fill="url(#full)"/>
      </g>
      <g><ellipse cx="262" cy="248" rx="50" ry="45" fill="url(#skin)"/><ellipse cx="262" cy="248" rx="50" ry="45" fill="#000" opacity=".13"/><ellipse cx="250" cy="228" rx="38" ry="24" fill="url(#hi)" opacity=".45"/>
        <path d="M262,284 C240,296 212,294 196,294" stroke="var(--c2)" stroke-width="20" stroke-linecap="round" fill="none"/>
        <g fill="var(--c3)"><circle cx="192" cy="294" r="10"/><circle cx="206" cy="297" r="10"/><circle cx="222" cy="298" r="10"/></g></g>
      <g class="headg">
        <circle cx="74" cy="130" r="20" fill="var(--c3)"/><circle class="far" cx="68" cy="126" r="9" fill="#0b0b0d"/>
        <path d="${HEAD}" fill="url(#skin)"/>
        <g clip-path="url(#ch)">
          <ellipse cx="146" cy="80" rx="36" ry="80" fill="url(#hi)" transform="rotate(32 146 80)"/>
          <path d="${HEAD}" fill="url(#under)" opacity=".8"/>
          <g fill="var(--s)" opacity=".5"><circle cx="160" cy="70" r="6"/><circle cx="168" cy="96" r="5"/><circle cx="164" cy="120" r="4"/></g>
        </g>
        <circle cx="54" cy="164" r="2.6" fill="#000" opacity=".6"/>
        <path class="mouth" d="M41,190 C72,200 112,196 142,172" stroke="#000" stroke-opacity=".62" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse class="gape" cx="52" cy="192" rx="17" ry="10" fill="#5a0f1c"/>
        <circle cx="112" cy="140" r="35" fill="var(--c3)"/><circle cx="112" cy="140" r="35" fill="url(#turret)"/>
        <g transform="translate(112 140)"><circle r="26" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>${eye('eye')}</g>
      </g>
      <g class="padg" transform="rotate(-7 84 262)">
        <path d="M48,240 H122 C142,240 150,262 152,286 C153,300 136,304 128,290 L120,276 H50 L42,290 C34,304 17,300 18,286 C20,262 28,240 48,240Z" fill="url(#pad)" stroke="#000" stroke-opacity=".5"/>
        <path d="M46,254 h7 v-7 h7 v7 h7 v7 h-7 v7 h-7 v-7 h-7z" fill="#cfd3d8"/><circle class="btn" cx="118" cy="252" r="4.5"/><circle class="btn" cx="110" cy="261" r="4.5"/><path d="M50,242 H120" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></g>
      <path d="M172,206 C166,240 150,258 128,266" stroke="var(--c3)" stroke-width="27" stroke-linecap="round" fill="none"/>
      <path d="M166,204 C160,234 146,250 128,258" stroke="#fff" stroke-opacity=".22" stroke-width="7" stroke-linecap="round" fill="none"/>
      <g fill="var(--c4)"><circle cx="118" cy="263" r="10"/><circle cx="121" cy="276" r="9"/><circle cx="30" cy="268" r="10"/><circle cx="33" cy="281" r="9"/></g>
    </svg>`;
    glow.innerHTML = `<svg viewBox="0 0 440 400">
      <g stroke="var(--s)" stroke-linecap="round" fill="none" class="bio">${[[14, 0.16], [4, 0.75]].map(([w, o]) => `<g stroke-width="${w}" opacity="${o}">${BANDS.map((d) => `<path d="${d}"/>`).join('')}<path class="taill"/></g>`).join('')}</g>
      <g transform="translate(112 140)" class="nighteye"><circle r="30" fill="#e9ffb0"/><g class="eye"><g class="pupil"><ellipse rx="9" ry="21" fill="#0b0b0d"/><circle cx="-7" cy="-9" r="5" fill="#fff"/></g><g class="eyelid"><circle r="33" fill="#0a0d08"/></g></g></g></svg>`;

    const els = [body, glow];
    const all = (s) => els.flatMap((e) => [...e.querySelectorAll(s)]);
    const pupils = all('.pupil'), lids = all('.eyelid'), far = body.querySelector('.far'), head = body.querySelector('.headg');
    const tail = body.querySelector('.tailp'), tailh = body.querySelector('.tailh'), taill = [...glow.querySelectorAll('.taill')];

    function pose(t) {
      const curl = 1.62 + Math.sin(t * 0.9) * 0.1, sway = Math.sin(t * 0.6) * 5;
      const L = [], R = [], mid = [];
      const push = (x, y, nx, ny, r) => { L.push([x + nx * r, y + ny * r]); R.push([x - nx * r, y - ny * r]); mid.push([x + nx * r * 0.3, y + ny * r * 0.3]); };
      for (let i = 0; i <= 14; i++) {
        const k = i / 14, m = 1 - k, ex = 382 + sway;
        const P = [[296, 226], [352, 232], [ex, 244], [ex, 284]];
        const x = m ** 3 * P[0][0] + 3 * m * m * k * P[1][0] + 3 * m * k * k * P[2][0] + k ** 3 * P[3][0];
        const y = m ** 3 * P[0][1] + 3 * m * m * k * P[1][1] + 3 * m * k * k * P[2][1] + k ** 3 * P[3][1];
        const dx = 3 * m * m * (P[1][0] - P[0][0]) + 6 * m * k * (P[2][0] - P[1][0]) + 3 * k * k * (P[3][0] - P[2][0]);
        const dy = 3 * m * m * (P[1][1] - P[0][1]) + 6 * m * k * (P[2][1] - P[1][1]) + 3 * k * k * (P[3][1] - P[2][1]);
        const n = Math.hypot(dx, dy); push(x, y, dy / n, -dx / n, 30 - k * 17);
      }
      for (let i = 1; i <= 34; i++) {
        const k = i / 34, a = k * Math.PI * 2 * curl, r = 38 * (1 - k * 0.8);
        push(382 + sway - 38 + Math.cos(a) * r, 284 + Math.sin(a) * r, Math.cos(a), Math.sin(a), 13 - k * 8);
      }
      const f = (a) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
      tail.setAttribute('d', `M${f(L)} L${f(R.reverse())}Z`);
      tailh.setAttribute('d', `M${f(mid.slice(3))}`); const td = `M${f(mid.slice(6))}`; taill.forEach((p) => p.setAttribute('d', td));
    }
    function look(dx, dy, t) {
      const n = Math.hypot(dx, dy) || 1, r = Math.min(13, n / 14);
      pupils.forEach((p) => p.setAttribute('transform', `translate(${(dx / n) * r} ${(dy / n) * r})`));
      far.setAttribute('transform', `translate(${Math.sin(t * 0.7) * 5} ${Math.cos(t * 1.1) * 4})`);
      head.setAttribute('transform', `rotate(${Math.max(-7, Math.min(7, (dy / n) * -7))} 170 190)`);
    }
    const blink = (shut) => lids.forEach((l) => (l.style.transform = shut ? 'scaleY(1)' : 'scaleY(0)'));
    blink(false); pose(0);
    return { pose, look, blink };
  };
})();
