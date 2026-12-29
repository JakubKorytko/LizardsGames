(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body, root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? Math.min(ms, 60) : ms));
  const mid = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, b }; };
  const portrait = () => matchMedia('(max-aspect-ratio: 74/100)').matches;
  const isNight = () => body.classList.contains('night');

  /* ---------- sound, off until asked for ---------- */
  let ac = null, sound = false;
  function beep(f, d = 0.12, type = 'triangle', vol = 0.12, to = f) {
    if (!sound) return;
    ac ||= new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  }

  const loader = { on: true };

  /* ---------- daily to do ---------- */
  const todo = (() => {
    const day = new Date().toDateString(), rows = $$('#todo li');
    let s = null; try { s = JSON.parse(localStorage.getItem('lizards-todo')); } catch {}
    if (s?.day !== day) s = { day, done: [] };
    const paint = () => { rows.forEach((li) => li.classList.toggle('done', s.done.includes(li.dataset.t))); $('#todo-n').textContent = `${s.done.length}/${rows.length}`; };
    $('#todo-tab').addEventListener('click', () => $('#todo-tab').setAttribute('aria-expanded', $('#todo').classList.toggle('open')));
    paint();
    return (id) => {
      if (s.done.includes(id)) return;
      s.done.push(id); try { localStorage.setItem('lizards-todo', JSON.stringify(s)); } catch {}
      paint(); beep(880, 0.18, 'triangle', 0.08, 1320); if (s.done.length === rows.length) party(2600);
    };
  })();

  /* ---------- build ---------- */
  const RUNS = [[4, 258], [288, 340], [347, 378], [385, 445], [452, 506], [513, 567], [574, 628], [635, 688], [695, 762], [769, 824], [831, 925], [932, 987], [994, 1048]];
  const sign = $('#letters'), board = $('#board'), ropes = $('.ropes');
  const letters = RUNS.map(() => ({ lift: 0, v: 0, lit: 0, c: [29, 26, 20], glow: 0, hold: 0 }));
  const pen = document.createElement('canvas'), ink = pen.getContext('2d'), tint = document.createElement('canvas').getContext('2d');
  sign.append(pen);
  const glyphs = new Image(); glyphs.src = getComputedStyle(root).getPropertyValue('--brand').match(/data:[^"')]+/)[0];
  // the eye and pad buttons keep their own colours, which the tinted mask cannot carry
  const face = new Image(); face.src = '/room/logo-face.png';
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), blend = (p, q, k) => p.map((v, i) => v * k + q[i] * (1 - k));
  let accent = rgb(SKINS.green.a), pw = 0, ph = 0;

  const casesEl = $('#cases');
  casesEl.innerHTML = GAMES.map((g, i) => `<button class="o case" data-i="${i}" data-id="${g.id}" aria-pressed="false" aria-label="${g.name}: put the disc in the TV">
    <span class="box"><span class="shadowbox"></span><span class="back"></span><span class="tray"></span><span class="cd"></span><span class="top"></span><span class="spine"></span><span class="side"></span>
    <span class="lid"><span class="front"><span class="hdr"></span><span class="art" style="background-image:url(${g.img})"></span><span class="ttl"><b>${g.name}</b></span></span>
    <span class="inside"><b>${g.name}</b><span>${g.desc}</span></span></span></span><span class="pip"></span></button>`).join('');
  const cases = $$('.case');
  $('#figs').innerHTML = SOCIAL.map((s) => `<a class="fig" data-id="${s.id}" href="${s.link}" ${s.link.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}><img src="${s.img}" alt=""><span>${s.label}</span></a>`).join('');

  /* ---------- chameleon ---------- */
  const cham = $('#cham'), glow = $('#chamglow'), hit = $('#chamhit'), trio = [cham, glow, hit];
  const rig = drawChameleon(cham, glow);
  let baseSkin = 'green', perch = 0, busy = false, lastMeal = -1e9, near = 0;
  function skin(name) {
    const k = SKINS[name] || SKINS.green;
    for (const e of trio) e.style.setProperty('--skin', k.f);
    body.style.setProperty('--a', k.a); accent = rgb(k.a); letters.forEach((l, i) => (l.hold = still ? 0 : (12 - i) * 0.045));
  }
  const wear = (name) => skin(name || baseSkin);
  function chamPoint(fx, fy) {
    const b = cham.getBoundingClientRect(), f = cham.classList.contains('flipx') ? 1 - fx : fx;
    return { x: b.left + b.width * f, y: b.top + b.height * fy, k: b.width / 440 };
  }
  // The svg keeps its ratio inside the box, so its drawing is shorter than the box on some perches.
  const eyeAt = () => chamPoint(89 / 440, 133 / 400), mouthAt = () => chamPoint(20 / 440, 194 / 400);

  function settle() {
    if (portrait() && perch > 1) perch = 0;
    trio.forEach((e) => { e.classList.remove('p0', 'p1', 'p2'); e.classList.add('p' + perch); e.classList.toggle('flipx', perch === 1 && portrait()); });
  }

  async function moveHouse(to) {
    if (busy) return; busy = true;
    body.classList.add('vanish'); rig.blink(false); beep(500, 0.5, 'sine', 0.08, 120);
    trio.forEach((e) => e.classList.add('gone')); await wait(1250);
    // portrait has room on the TV only, so there the second spot is the same one, turned around
    const spots = portrait() ? 2 : 3;
    perch = (to ?? perch + 1 + ((Math.random() * (spots - 1)) | 0)) % spots; settle();
    await wait(700); trio.forEach((e) => e.classList.remove('gone')); await wait(700);
    body.classList.remove('vanish'); busy = false;
  }

  const tongue = $('#tg-line'), tip = $('#tg-tip');
  async function snap() {
    if (busy || fly.eaten) return; busy = true; lastMeal = performance.now();
    const m = mouthAt(), target = { x: fly.x, y: fly.y }; body.classList.add('eating'); rig.blink(false);
    const w = Math.max(5, 15 * m.k); tongue.setAttribute('stroke-width', w); tip.setAttribute('r', w * 0.95);
    const draw = (k) => { const x = m.x + (target.x - m.x) * k, y = m.y + (target.y - m.y) * k, sag = Math.sin(k * 3) * 16 * m.k; tongue.setAttribute('d', `M${m.x},${m.y} Q${(m.x + x) / 2},${(m.y + y) / 2 + sag} ${x},${y}`); tip.setAttribute('cx', x); tip.setAttribute('cy', y); return { x, y }; };
    const run = (ms, f) => new Promise((done) => { if (still) { f(1); return done(); } const t0 = performance.now(); const s = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); f(k); k < 1 ? requestAnimationFrame(s) : done(); }; requestAnimationFrame(s); });
    beep(180, 0.12, 'sawtooth', 0.07, 900);
    await run(110, (k) => { if (!fly.auto) { target.x = fly.x; target.y = fly.y; } draw(k); });
    fly.eaten = true; todo('feed'); body.classList.add('eaten'); fly.el.classList.add('caught'); beep(240, 0.08, 'square', 0.06);
    await wait(90);
    await run(210, (k) => { const p = draw(1 - k); fly.el.style.transform = `translate(${p.x}px,${p.y}px) scale(${1 - k * 0.6})`; });
    fly.el.classList.remove('caught'); tongue.setAttribute('d', ''); tip.setAttribute('r', 0); body.classList.remove('eating'); body.classList.add('full'); rig.blink(true);
    await wait(180); rig.blink(false); await wait(1500);
    const e = mouthAt(); body.classList.remove('full'); body.classList.add('eating'); beep(90, 0.22, 'sawtooth', 0.09, 60);

    // the target is read each frame, so the firefly lands where the pointer is by then
    if (!fly.auto) fly.el.classList.add('caught');
    if (!fly.auto) await run(420, (k) => { const q = 1 - (1 - k) ** 3, x = e.x + (fly.x - e.x) * q, y = e.y + (fly.y - e.y) * q - Math.sin(k * Math.PI) * 90 * e.k; fly.el.style.transform = `translate(${x}px,${y}px) rotate(${k * 720}deg)`; });
    fly.el.classList.remove('caught'); body.classList.remove('eating', 'eaten'); fly.eaten = false;
    if (fly.auto) { fly.x = e.x; fly.y = e.y; fly.vx = -300; fly.vy = -260; fly.goal = null; }
    lastMeal = performance.now(); busy = false;
  }
  hit.addEventListener('click', () => (performance.now() - lastMeal > 5000 ? snap() : moveHouse()));

  /* ---------- firefly: it is the cursor, the torch and the loading bar ---------- */
  const fly = { el: $('#fly'), x: innerWidth * 0.5, y: innerHeight * 0.5, vx: 0, vy: 0, auto: true, goal: null, eaten: false, tilt: 0 };
  const ivies = $$('.ivy'), dusk = $('#nightfall');
  const LAND = '.todo-tab, .case, .fig, .lamp, .card a, .knob, .secret, .plant, #chamhit, .stickers.full';
  if (fine && !still) body.classList.add('flycursor');
  addEventListener('pointermove', (e) => {
    if (body.classList.contains('loading')) return;
    if (e.pointerType === 'mouse') { fly.auto = false; fly.vx = e.clientX - fly.x; fly.x = e.clientX; fly.y = e.clientY; if (!still) ivies.forEach((v) => (v.style.translate = `${(0.5 - e.clientX / innerWidth) * 9}px ${(0.5 - e.clientY / innerHeight) * 5}px`)); if (still) lookOnce(); }
    else fly.goal = { x: e.clientX, y: e.clientY - 26, until: performance.now() + 5000 };
    fly.el.classList.toggle('land', !!e.target.closest?.(LAND));
  }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { fly.auto = true; fly.goal = { x: e.clientX, y: e.clientY - 10, until: performance.now() + 5000 }; } });
  addEventListener('focusin', (e) => { if (!e.target.matches(':focus-visible')) return; const m = mid(e.target); fly.auto = true; fly.goal = { x: m.b.left + m.w * 0.8, y: m.b.top + m.h * 0.25, until: performance.now() + 20000 }; if (still) { fly.x = fly.goal.x; fly.y = fly.goal.y; lookOnce(); } });

  function steer(dt, t) {
    const now = performance.now();
    if (fly.goal && now > fly.goal.until) fly.goal = null;
    const spots = [$('#lamp'), cases[1], $('#tv'), sign, $('#figs a'), $('#plant')];
    if (!fly.goal) { const m = mid(spots[(Math.random() * spots.length) | 0]); fly.goal = { x: m.x + (Math.random() - 0.5) * m.w * 1.3, y: m.y + (Math.random() - 0.5) * m.h, until: now + 2600 + Math.random() * 2600, loose: 1 }; }
    const g = fly.goal, wob = g.loose ? 46 : 5, tx = g.x + Math.sin(t * 2.1) * wob, ty = g.y + Math.cos(t * 2.9) * wob, k = g.loose ? 5 : 34, d = g.loose ? 2.4 : 9;
    fly.vx += ((tx - fly.x) * k - fly.vx * d) * dt; fly.vy += ((ty - fly.y) * k - fly.vy * d) * dt;
    fly.x += fly.vx * dt; fly.y += fly.vy * dt;
  }

  function lookOnce() { const e = eyeAt(), s = cham.classList.contains('flipx') ? -1 : 1; rig.look((fly.x - e.x) * s, fly.y - e.y, 0); place(); }
  function place() {
    if (!fly.eaten) fly.el.style.transform = `translate(${fly.x}px,${fly.y}px) rotate(${fly.tilt}deg)`;
    if (isNight() && !fly.eaten) dusk.style.transform = `translate(${fly.x}px,${fly.y}px)`;
  }

  /* ---------- sign ---------- */
  let swing = 0, swingV = 0, chord = 0, drawn = 0;
  let penKey = '';
  function signStep(dt, now) {
    const night = isNight(), b = sign.getBoundingClientRect(), close = fly.y > b.top - 40 && fly.y < b.bottom + 40 && !fly.eaten;
    if (close && !loader.on && fly.x > b.left && fly.x < b.right && !still) swingV += Math.max(-30, Math.min(30, fly.vx)) * 0.012;
    swingV += (-swing * 14 - swingV * 1.1) * dt; swing += swingV * dt; swing = Math.max(-5, Math.min(5, swing));
    if (Math.abs(swing - drawn) > 0.004) { drawn = swing; for (const el of [sign, board, ropes]) el.style.rotate = swing.toFixed(3) + 'deg'; }
    let lit = 0, key = '';
    letters.forEach((l, i) => {
      const x = b.left + b.width * (0.02 + ((RUNS[i][0] + RUNS[i][1]) / 2112) * 0.96), d = Math.abs(fly.x - x) / (b.width * 0.075), on = close && d < 1;
      if (!still) { l.v += (((on ? (1 - d) * 0.2 : 0) - l.lift) * 190 - l.v * 15) * dt; l.lift += l.v * dt; }
      if (on && night && !loader.on) { if (now > l.lit) beep(262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][i] / 12), 0.3, 'triangle', 0.07); l.lit = now + 7000; }
      const shine = night && (now < l.lit || l.keep); if (shine) lit++;
      const want = shine ? blend(accent, [242, 255, 196], 0.55) : night ? [23, 22, 19] : on ? blend(accent, [26, 42, 16], 0.62) : i ? [29, 26, 20] : blend(accent, [20, 32, 14], 0.42);
      if (l.hold > 0 && !night) l.hold -= dt; else { const k = still ? 1 : Math.min(1, dt * (shine || on ? 16 : 6)); l.c = blend(want, l.c, k); l.glow += ((shine ? 1 : 0) - l.glow) * k; }
      key += l.c.map(Math.round) + ',' + l.lift.toFixed(3) + ',' + l.glow.toFixed(2) + ';';
    });
    if (key !== penKey && glyphs.complete && face.complete) { penKey = key; drawSign(); }
    if (lit === 13 && !chord && !loader.on) { chord = 1; party(5000); setTimeout(() => (chord = 0), 12000); }
  }
  function sizeSign() { pw = Math.min(1500, Math.round(sign.offsetWidth * 2 * Math.min(2, devicePixelRatio))); ph = Math.round((pw * sign.offsetHeight) / sign.offsetWidth); pen.width = pw * 1.2; pen.height = ph * 1.8; penKey = ''; }
  function drawSign() {
    if (!pw) sizeSign(); ink.clearRect(0, 0, pen.width, pen.height); const k = (pw * 0.86) / 1056, gh = ph * 0.8, t = tint.canvas;
    letters.forEach((l, i) => {
      const [a, z] = RUNS[i], w = Math.ceil((z - a + 4) * k), h = Math.ceil(gh); t.width = w; t.height = h;
      tint.drawImage(glyphs, a - 2, 0, z - a + 4, 299, 0, 0, w, h); tint.globalCompositeOperation = 'source-in'; tint.fillStyle = `rgb(${l.c.map(Math.round)})`; tint.fillRect(0, 0, w, h);
      ink.shadowColor = `rgba(${accent},${l.glow})`; ink.shadowBlur = l.glow > 0.02 ? ph * 0.13 : 0;
      ink.drawImage(t, pw * 0.17 + (a - 2) * k, ph * 0.5 - l.lift * ph);
      if (!i) { ink.shadowBlur = 0; ink.drawImage(face, a - 2, 0, z - a + 4, 299, pw * 0.17 + (a - 2) * k, ph * 0.5 - l.lift * ph, w, h); }
    });
  }
  function party(ms) { body.classList.add('party'); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.4), i * 110)); setTimeout(() => body.classList.remove('party'), ms); }

  /* ---------- TV ---------- */
  const cv = $('#screen'), ctx = cv.getContext('2d'), card = $('#card'), nameEl = $('#card-name'), descEl = $('#card-desc'), link = $('#card-link');
  const noise = Object.assign(document.createElement('canvas'), { width: 160, height: 120 }), nctx = noise.getContext('2d');
  const ptr = { on: false, x: 320, y: 240, still };
  let toy = TOYS.idle(), channel = -1, loadingDisc = false, unlocked = false, blip = 0;
  function label(n, d, url) { nameEl.textContent = n; descEl.textContent = d; link.hidden = !url; if (url) link.href = url; card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip'); }
  function tune(ch) {
    channel = ch; const g = GAMES[ch];
    toy = ch === 3 ? TOYS.secret() : g ? TOYS[g.id]() : TOYS.idle();
    const scr = $('#tvscreen'); scr.classList.remove('tuning'); void scr.offsetWidth; scr.classList.add('tuning'); blip = 0.28; beep(1400, 0.2, 'sawtooth', 0.04, 90);
    baseSkin = ch === 3 ? 'gold' : g ? g.id : 'green'; wear();
    body.classList.toggle('playing', ch >= 0);
    cases.forEach((c, i) => { c.classList.toggle('playing', i === ch); c.classList.toggle('out', i === ch); c.setAttribute('aria-pressed', i === ch); c.setAttribute('aria-label', i === ch ? `${GAMES[i].name}: take the disc out` : `${GAMES[i].name}: put the disc in the TV`); });
    if (g) label(g.name, g.desc, g.link); else if (ch === 3) label('Channel 0', 'Three stickers, one spare channel. This one lives only in this TV.'); else label('No disc in the TV', 'Pick a box from the shelf.');
  }
  // The disc leaving the TV is a copy, so it can cross paths with the one going in.
  async function eject(i) {
    const c = cases[i];
    if (still || !c || c.dataset.back) return;
    c.dataset.back = '1'; c.classList.add('out', 'active', 'returning');
    const disc = $('#disc').cloneNode(), slot = mid($('#slot'));
    disc.removeAttribute('id'); $('#disc').after(disc);
    const s = c.offsetWidth / 215, r = 84 * s, k = (slot.w * 0.92) / (168 * s);
    disc.style.setProperty('--cs', s + 'px');
    const at = (x, y, sx, sy) => `translate(${x - r}px,${y - r}px) scale(${sx},${sy})`;
    const up = { x: slot.x, y: slot.y - r * 1.4 };
    beep(500, 0.1, 'square', 0.05, 300);
    await disc.animate([{ opacity: 1, transform: at(slot.x, slot.y, k, 0.05) }, { opacity: 1, transform: at(up.x, up.y, 1, 1) }], { duration: 280, easing: 'ease-out', fill: 'forwards' }).finished;
    const f = mid($('.cd', c)), e = f.w / (168 * s);
    await disc.animate([{ opacity: 1, transform: at(up.x, up.y, 1, 1) }, { opacity: 1, transform: at(f.x, f.y, e, e) }], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).finished;
    if (channel !== i) c.classList.remove('out');
    disc.remove(); await wait(120);
    c.classList.remove('active', 'returning'); delete c.dataset.back;
  }
  async function insert(i) {
    if (loadingDisc || cases.some((e) => e.dataset.back)) return; const old = channel; if (i === old) { tune(-1); return eject(old); }
    if (old >= 0) { loadingDisc = true; tune(-1); await eject(old); await wait(180); }
    loadingDisc = true; const c = cases[i], disc = $('#disc'), slot = mid($('#slot'));
    if (!still) {
      c.classList.add('active'); beep(300, 0.1, 'square', 0.05, 500); await wait(750);
      const f = mid($('.cd', c)), s = f.w / 168; disc.style.setProperty('--cs', s + 'px'); const r = 84 * s, k = (slot.w * 0.92) / (168 * s);
      const at = (x, y, sx, sy, rot) => `translate(${x - r}px,${y - r}px) scale(${sx},${sy}) rotate(${rot}deg)`;
      const top = Math.max(r * 0.7, Math.min(f.y, slot.y) - f.h * 1.1);
      const a = disc.animate([
        { opacity: 1, transform: at(f.x, f.y, 1, 1, 0), easing: 'ease-in-out' }, { opacity: 1, offset: 0.24, transform: at(f.x, f.y - f.h * 0.45, 1.12, 1.12, 30), easing: 'ease-in' },
        { opacity: 1, offset: 0.57, transform: at((f.x + slot.x) / 2, top, 1.1, 1.1, 420), easing: 'ease-in' }, { opacity: 1, offset: 0.87, transform: at(slot.x, slot.y - 6 * s, k, 0.12, 720) }, { opacity: 1, transform: at(slot.x, slot.y, k * 0.9, 0.01, 720) },
      ], { duration: 1250 });
      c.classList.add('out'); setTimeout(() => c.classList.remove('active'), 560); await a.finished; beep(120, 0.15, 'square', 0.08, 70);
    }
    loadingDisc = false; tune(i); todo('play');
  }
  cases.forEach((c, i) => c.addEventListener('click', () => insert(i)));
  const cvPos = (e) => { const b = cv.getBoundingClientRect(); ptr.x = ((e.clientX - b.left) / b.width) * 640; ptr.y = ((e.clientY - b.top) / b.height) * 480; };
  cv.addEventListener('pointermove', (e) => { ptr.on = true; cvPos(e); });
  cv.addEventListener('pointerleave', () => (ptr.on = false));
  cv.addEventListener('pointerdown', (e) => { cvPos(e); ptr.on = true; if (toy.click(ptr.x, ptr.y)) beep(660, 0.09, 'square', 0.05, 330); });
  cv.addEventListener('keydown', (e) => {
    const s = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key];
    if (s) { e.preventDefault(); ptr.on = true; ptr.x = Math.max(0, Math.min(640, ptr.x + s[0])); ptr.y = Math.max(0, Math.min(480, ptr.y + s[1])); }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); (toy.key ? toy.key() : toy.click(ptr.x, ptr.y)); }
  });
  cv.addEventListener('blur', () => (ptr.on = false));
  let turn = 0;
  $('#k-ch').addEventListener('click', (e) => { if (loadingDisc || cases.some((c) => c.dataset.back)) return; e.currentTarget.style.rotate = (turn += 72) + 'deg'; const old = channel, next = old + 1 > (unlocked ? 3 : 2) ? -1 : old + 1; if (next >= 0 && next < 3) return void insert(next); tune(next); void eject(old); });
  $('#k-snd').addEventListener('click', (e) => { sound = !sound; e.currentTarget.setAttribute('aria-pressed', sound); beep(700, 0.15); });

  /* ---------- lamp and the things in the dark ---------- */
  const lamp = $('#lamp');
  function setLamp(on) { body.classList.toggle('night', !on); lamp.setAttribute('aria-pressed', on); lamp.setAttribute('aria-label', on ? 'Turn lamp off' : 'Turn lamp on'); measure(); place(); }
  const plug = $('#plug'), socket = $('#socket'), wires = $$('.cord path:not(.pins)');
  let pulled = 0, plugging = false;
  // 0 is seated in the socket, 1 is pulled out and hanging
  function cord(p) {
    pulled = p;
    const css = getComputedStyle(lamp), sx = +css.getPropertyValue('--sx'), sy = +css.getPropertyValue('--sy');
    const x = sx - 20 * p, y = sy + 62 * p, a = 38 * p;
    const rad = (a * Math.PI) / 180, ex = x - 24 * Math.sin(rad), ey = y + 24 * Math.cos(rad);
    socket.setAttribute('transform', `translate(${sx} ${sy})`);
    plug.setAttribute('transform', `translate(${x} ${y}) rotate(${a})`);
    const d = `M168 274C${sx + 46} 282 ${sx + 38} 340 ${sx + 36} ${(274 + ey) / 2}S ${ex + 10} ${ey + 74} ${ex} ${ey}`;
    for (const w of wires) w.setAttribute('d', d);
  }
  function pull(to, ms) {
    return new Promise((done) => {
      if (still) { cord(to); done(); return; }
      const from = pulled, t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms), back = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
        cord(from + (to - from) * back);
        if (t < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }
  cord(0);
  lamp.addEventListener('click', async () => {
    if (plugging) return;
    if (!isNight()) todo('power');
    plugging = true;
    if (isNight()) { await pull(0, 260); setLamp(true); beep(900, 0.05, 'square', 0.08); }
    else { const out = pull(1, 420); await wait(still ? 0 : 90); setLamp(false); beep(500, 0.05, 'square', 0.08); await out; }
    plugging = false;
  });
  function measure() {
    dusk.style.setProperty('--fr', Math.max(105, Math.min(300, innerWidth * 0.13)) + 'px');
  }
  addEventListener('resize', () => { measure(); sizeSign(); cord(pulled); settle(); });

  const slots = $$('#stickers i'); let found = 0;
  $$('.secret').forEach((s) => s.addEventListener('click', async () => {
    if (s.classList.contains('found')) return;
    const i = +s.dataset.secret, a = mid(s), z = mid(slots[i]), im = $('img', s).cloneNode(); im.className = 'toast'; im.style.cssText = `left:${a.b.left}px;top:${a.b.top}px;width:${a.w}px`; body.append(im); s.classList.add('found'); beep(520, 0.4, 'triangle', 0.1, 1040);
    const k = (z.w * 0.8) / a.w;
    if (!still) await im.animate([{ transform: 'none' }, { transform: 'scale(1.25) rotate(-8deg)', offset: 0.3 }, { transform: `translate(${z.x - a.x}px,${z.y - a.y}px) scale(${k}) rotate(350deg)` }], { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)' }).finished;
    im.remove(); slots[i].classList.add('got'); found++; $('#todo-s').textContent = `${found}/3`; if (found === 3) todo('secrets'); $('#stickers').setAttribute('aria-label', `Stickers: ${found} of 3 found`);
    if (found === 3) { unlocked = true; $('#stickers').classList.add('full'); $('#stickers').setAttribute('aria-label', 'Open channel 0'); party(2600); await wait(900); const old = channel; tune(3); void eject(old); }
  }));
  $('#stickers').addEventListener('click', () => { if (!unlocked || loadingDisc) return; const old = channel; tune(3); void eject(old); });

  /* ---------- small touches ---------- */
  $$('.case, .fig').forEach((el) => {
    const on = () => wear(el.dataset.id), off = () => wear();
    el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); el.addEventListener('focus', on); el.addEventListener('blur', off);
  });
  const re = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const fleck = (cls, x, y) => { const l = document.createElement('i'); l.className = cls; l.style.left = x + 'px'; l.style.top = y + 'px'; body.append(l); return l; };
  function shed(x, y, i) {
    const l = fleck('leaf', x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 30), d = (Math.random() - 0.5) * 170, h = Math.min(innerHeight - y, innerHeight * (0.3 + Math.random() * 0.35));
    l.animate([{ transform: 'none' }, { transform: `translate(${d}px,${h * 0.5}px) rotate(200deg)` }, { transform: `translate(${-d / 3}px,${h * 0.9}px) rotate(340deg)`, opacity: 1, offset: 0.85 }, { transform: `translate(${-d / 3}px,${h}px) rotate(380deg)`, opacity: 0 }], { duration: 1800 + i * 260, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => l.remove());
  }

  // the ivy lets pointers through, so a click counts when it lands on a drawn leaf
  const masks = new Map();
  function leafy(v, x, y) {
    const b = v.getBoundingClientRect(), u = (x - b.left) / b.width, w = (y - b.top) / b.height;
    if (u < 0 || u >= 1 || w < 0 || w >= 1 || !v.naturalWidth) return false;
    if (!masks.has(v)) { const c = document.createElement('canvas'); c.width = v.naturalWidth; c.height = v.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0); masks.set(v, g); }
    return masks.get(v).getImageData(u * v.naturalWidth, w * v.naturalHeight, 1, 1).data[3] > 128;
  }
  addEventListener('click', (e) => {
    if (loader.on || e.target.closest('button, a, .todo')) return;
    const v = ivies.find((i) => leafy(i, e.clientX, e.clientY)); if (!v) return;
    beep(900, 0.18, 'triangle', 0.05, 320); todo('ivy'); if (still) return;
    v.animate([{ transform: 'none' }, { transform: 'rotate(.8deg)' }, { transform: 'rotate(-.6deg)' }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
    for (let i = 0; i < 5; i++) shed(e.clientX, e.clientY, i);
  });

  let watering = false;
  $('#plant').addEventListener('click', async () => {
    const plant = $('#plant'); if (watering) return; todo('water'); if (still) return beep(200, 0.2, 'sine', 0.06, 140);
    watering = true;
    const m = mid(plant), cw = Math.max(46, m.w * 0.62), ch = cw * 0.715, x = m.x + m.w * 0.06, y = m.b.top + m.h * 0.12;
    const can = document.createElement('img'); can.src = '/room/can.webp'; can.alt = ''; can.className = 'can';
    can.style.cssText = `left:${x - cw * 0.08}px;top:${y - ch * 0.26}px;width:${cw}px`; body.append(can);
    const away = `translate(${cw * 0.5}px,${-ch * 0.5}px)`;
    await can.animate([{ transform: away, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' }).finished;
    await can.animate([{ transform: 'none' }, { transform: 'rotate(-34deg)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished;
    const fall = m.b.top + m.h * 0.68 - y;
    for (let i = 0; i < 14; i++) {
      const d = fleck('drop', x + (Math.random() - 0.5) * 8, y);
      d.animate([{ transform: 'none' }, { transform: `translate(${-m.w * 0.06 - Math.random() * 6}px,${fall}px)` }], { duration: 480, delay: i * 70, easing: 'cubic-bezier(.4,0,1,1)', fill: 'backwards' }).finished.then(() => d.remove());
      if (i % 4 === 0) beep(700 + Math.random() * 300, 0.08, 'sine', 0.04, 300);
    }
    await wait(1250);
    re(plant, 'wob');
    await can.animate([{ transform: 'rotate(-34deg)', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.45 }, { transform: away, opacity: 0 }], { duration: 560, easing: 'ease-in-out', fill: 'forwards' }).finished;
    can.remove(); watering = false;
  });

    /* ---------- loop ---------- */
  let last = performance.now(), blinkAt = 2;
  function frame(now) {
    const dt = Math.min(0.04, (now - last) / 1000), t = now / 1000; last = now;
    if (fly.auto && !loader.on && !fly.eaten && !still) steer(dt, t);
    fly.tilt += (Math.max(-28, Math.min(28, fly.auto ? fly.vx * 0.05 : fly.vx * 1.4)) - fly.tilt) * 0.12; if (!fly.auto) fly.vx *= 0.85;
    if (still) fly.tilt = 0;
    place(); signStep(dt, now);
    if (!still) {
      const e = eyeAt(), s = cham.classList.contains('flipx') ? -1 : 1, dx = fly.x - e.x, dy = fly.y - e.y, d = Math.hypot(dx, dy);
      if (channel >= 0 && d > 620 * e.k * 1.4 && t % 9 < 5) { const q = mid(cv); rig.look((q.x - e.x) * s, q.y - e.y, t); } else rig.look(dx * s, dy, t);
      rig.pose(t);
      if (t > blinkAt && !busy) { rig.blink(true); setTimeout(() => rig.blink(false), 110); blinkAt = t + 2 + Math.random() * 4; }
      const tease = !loader.on && d < 330 * e.k && d > 40 * e.k && now - lastMeal > 9000 && !busy && !fly.eaten && !document.querySelector('.case:hover, .fig:hover, .card a:hover, .knob:hover');
      near = tease ? near + dt : 0; if (near > 1.3) { near = 0; snap(); }
    }
    if (blip > 0) { blip -= dt; const im = nctx.createImageData(160, 120), p = new Uint32Array(im.data.buffer); for (let i = 0; i < p.length; i++) { const v = (Math.random() * 190) | 0; p[i] = 0xff000000 | (v << 16) | (v << 8) | v; } nctx.putImageData(im, 0, 0); ctx.drawImage(noise, 0, 0, 640, 480); }
    else toy.step(ctx, still && !ptr.on ? 0 : dt, ptr, still && !ptr.on ? 0 : t);
    requestAnimationFrame(frame);
  }

  /* ---------- loading: the firefly lights one letter per loaded piece ---------- */
  async function boot() {
    tune(-1); wear(); measure(); body.classList.add('loading');
    const pics = [...document.images, ...TOY_IMAGES]; let done = 0; pics.forEach((i) => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => done++));
    const u = $('#stage').offsetWidth / +getComputedStyle(root).getPropertyValue('--sw'), w = sign.offsetWidth, h = sign.offsetHeight, target = Math.min(innerWidth * 0.8, 900), s = target / w;
    const st = $('#stage').getBoundingClientRect(), ox = st.left + sign.offsetLeft + w / 2, oy = st.top + sign.offsetTop - 200 * u;
    const set = (a, b, c) => [sign, board].forEach((e) => { e.style.setProperty('--lx', a + 'px'); e.style.setProperty('--ly', b + 'px'); e.style.setProperty('--ls', c); });
    if (!still) {
      set(innerWidth / 2 - ox, innerHeight * 0.46 - oy - s * (200 * u + h / 2), s);
      let skip = false; const sk = () => (skip = true); addEventListener('pointerdown', sk, { once: true }); addEventListener('keydown', sk, { once: true });
      const L = innerWidth / 2 - target / 2, t0 = performance.now(); let prog = -0.06;
      await new Promise((res) => { let p = t0; (function go(now) {
        const dt = Math.min(0.05, (now - p) / 1000); p = now; const cap = done / pics.length;
        prog = Math.min(prog + dt * 0.72, cap >= 1 ? 1.06 : cap * 0.95);
        fly.x = L + target * prog; fly.y = innerHeight * 0.46 + Math.sin(now / 130) * h * s * 0.16 - h * s * 0.1; fly.vx = 120;
        letters.forEach((l, i) => { if (prog > RUNS[i][0] / 1056) l.keep = true; });
        if (skip || prog >= 1.05 || now - t0 > 9000) res(); else requestAnimationFrame(go); })(t0); });
      letters.forEach((l) => (l.keep = true)); await wait(skip ? 0 : 260);
      const m = mid(lamp), a = { x: fly.x, y: fly.y }, b = { x: m.b.left + m.w * 0.3, y: m.b.top + m.h * 0.42 }, t1 = performance.now(), dur = skip ? 120 : 520;
      await new Promise((res) => (function go(now) { const k = Math.max(0, Math.min(1, (now - t1) / dur)), e = k * k * (3 - 2 * k); fly.x = a.x + (b.x - a.x) * e; fly.y = a.y + (b.y - a.y) * e - Math.sin(k * 3.14) * 60; k < 1 ? requestAnimationFrame(go) : res(); })(t1));
      body.classList.add('settle', 'reveal'); body.classList.remove('loading'); set(0, 0, 1);
      for (const ms of [70, 90, 50]) { setLamp(!isNight()); await wait(ms); }
    }
    body.classList.remove('loading'); setLamp(true); letters.forEach((l) => (l.keep = false)); loader.on = false; fly.goal = null; fly.vx = fly.vy = 0;
    if (still) { fly.x = innerWidth * 0.5; fly.y = innerHeight * 0.4; lookOnce(); }
    await wait(1200); body.classList.remove('settle', 'reveal'); body.dataset.ready = '1';
  }
  window.lizards = { letters, snap, moveHouse, tune, setLamp, fly };
  requestAnimationFrame(frame); boot();
})();
