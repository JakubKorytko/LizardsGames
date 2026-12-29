// Small TV toys built from the cover art. They are not the games, only a taste of each one.
(() => {
  const W = 640, H = 480, TAU = Math.PI * 2;
  const pic = (n) => Object.assign(new Image(), { src: `/room/${n}` });
  const I = { fnaf: pic('fnaf-clicker.webp'), cow: pic('cows-revenge.webp'), dark: pic('chameleon.webp'), ufo: pic('ufo.webp'), ra: pic('rock-a.webp'), rb: pic('rock-b.webp'), rc: pic('rock-c.webp'), logo: pic('logo.png') };
  window.TOY_IMAGES = Object.values(I);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ok = (i) => i.complete && i.naturalWidth;

  function osd(c, s, x, y, size = 18, align = 'left', col = '#fff') {
    c.font = `${size}px Pixel, monospace`; c.textAlign = align; c.textBaseline = 'top';
    c.fillStyle = '#000a'; c.fillText(s, x + 2, y + 2); c.fillStyle = col; c.fillText(s, x, y);
  }
  const pad = (n) => String(n).padStart(3, '0');

  function noDisc() {
    const cols = ['#7ddc5a', '#ffb43c', '#ff6a4d', '#5aa6ff', '#ecdf3c'];
    const buf = document.createElement('canvas'); buf.width = buf.height = 150;
    let x = 90, y = 110, vx = 92, vy = 70, n = 0, painted = -1;
    return { step(c, dt, p, t) {
      x += vx * dt; y += vy * dt;
      if (x < 14 || x > W - 164) { vx *= -1; x = Math.max(14, Math.min(W - 164, x)); n++; }
      if (y < 14 || y > H - 164) { vy *= -1; y = Math.max(14, Math.min(H - 164, y)); n++; }
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d2230'); g.addColorStop(1, '#08131c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (ok(I.logo) && painted !== n) {
        const b = buf.getContext('2d'); b.clearRect(0, 0, 150, 150); b.globalCompositeOperation = 'source-over'; b.drawImage(I.logo, 0, 0, 148, 150);
        b.globalCompositeOperation = 'source-in'; b.fillStyle = cols[n % cols.length]; b.fillRect(0, 0, 150, 150); painted = n;
      }
      c.drawImage(buf, x, y);
      osd(c, 'NO DISC', 28, 28, 18, 'left', '#cfe6f2');
      if (!p.still && t % 1.6 > 1.1) return;
      osd(c, 'PICK A BOX', W / 2, H - 52, 20, 'center', '#cfe6f2');
    }, click() { vx *= -1; n++; } };
  }

  function fnaf() {
    let m = null, wait = 0.3, hits = 0, bits = [];
    const spawn = () => (m = { x: rnd(140, W - 140), y: rnd(170, H - 120), s: 0, life: rnd(1.5, 2.1), r: rnd(82, 118) });
    return { step(c, dt, p) {
      c.fillStyle = '#070506'; c.fillRect(0, 0, W, H);
      const g = c.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, 380); g.addColorStop(0, '#3a1a10'); g.addColorStop(1, '#070506'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (!m) { wait -= dt; if (wait <= 0 || p.still) spawn(); }
      if (m) {
        m.life -= dt; m.s += ((m.life > 0.18 ? 1 : 0) - m.s) * Math.min(1, dt * 14); if (p.still) m.s = 1;
        const r = m.r * m.s;
        if (r > 1 && ok(I.fnaf)) { c.save(); c.beginPath(); c.arc(m.x, m.y, r, 0, TAU); c.clip(); c.drawImage(I.fnaf, m.x - r * 1.12, m.y - r * 1.12, r * 2.24, r * 2.24); c.restore(); c.lineWidth = 5; c.strokeStyle = '#000'; c.beginPath(); c.arc(m.x, m.y, r, 0, TAU); c.stroke(); }
        if (m.life <= 0) { m = null; wait = rnd(0.25, 0.7); }
      }
      bits = bits.filter((b) => (b.t -= dt) > 0);
      for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; c.fillStyle = b.c; c.fillRect(b.x, b.y, b.r, b.r); }
      osd(c, `HITS ${pad(hits)}`, 28, 28);
      if (!hits) osd(c, 'CLICK THE BEAR', W / 2, H - 52, 18, 'center', '#ffb07a');
    }, click(x, y) {
      if (!m || Math.hypot(x - m.x, y - m.y) > m.r * 1.1) return false;
      hits++; for (let i = 0; i < 26; i++) bits.push({ x: m.x, y: m.y, vx: rnd(-420, 420), vy: rnd(-520, 80), r: rnd(6, 17), t: rnd(0.4, 0.9), c: ['#a04a1c', '#6e2d11', '#e08a4a', '#fff'][i % 4] });
      m = null; wait = 0.35; return true;
    }, key() { return m && this.click(m.x, m.y); }, target: () => m };
  }

  function cow() {
    let u = { x: 190, y: 220, vy: 0 }, rocks = [], next = 0.4, score = 0, hurt = 0, scroll = 0;
    return { step(c, dt, p, t) {
      scroll += dt * 90;
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d98422'); g.addColorStop(1, '#e8a730'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8dca0'; c.beginPath(); c.moveTo(330, 0); c.quadraticCurveTo(230, 200, 240, H); c.lineTo(350, H); c.quadraticCurveTo(360, 160, 500, 0); c.fill();
      for (const [col, base, a, sp] of [['#6d4a22', 372, 20, 0.6], ['#8f622a', 392, 17, 1], ['#b87c2f', 424, 14, 1.5]]) {
        c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, base + Math.sin((x + scroll * sp) / 95) * a); c.lineTo(W, H); c.fill(); c.lineWidth = 3; c.strokeStyle = '#1a0f05'; c.stroke();
      }
      let tx = 190, ty = 215 + Math.sin(t * 1.3) * 60;
      if (p.on) { tx = p.x; ty = p.y; } else { const r = rocks.find((q) => q.x > u.x - 40 && q.x < u.x + 300 && Math.abs(q.y - u.y) < q.r + 80); if (r) ty = r.y > u.y ? r.y - r.r - 100 : r.y + r.r + 100; }
      const k = Math.min(1, dt * 5), oy = u.y; u.x += (Math.max(90, Math.min(W - 90, tx)) - u.x) * k; u.y += (Math.max(70, Math.min(H - 80, ty)) - u.y) * k;
      if ((next -= dt) < 0) { next = rnd(0.75, 1.3); const i = [I.ra, I.rb, I.rc][(Math.random() * 3) | 0]; rocks.push({ i, x: W + 90, y: rnd(50, H - 60), r: rnd(28, 52), a: rnd(0, 6), s: rnd(170, 290), w: rnd(-1.4, 1.4) }); }
      if (p.still && !rocks.length) rocks.push({ i: I.rb, x: 480, y: 130, r: 56, a: 0, s: 0, w: 0 }, { i: I.ra, x: 420, y: 350, r: 40, a: 1, s: 0, w: 0 });
      hurt = Math.max(0, hurt - dt);
      for (const r of rocks) {
        r.x -= r.s * dt; r.a += r.w * dt;
        if (ok(r.i)) { c.save(); c.translate(r.x, r.y); c.rotate(r.a); const q = r.i.height / r.i.width; c.drawImage(r.i, -r.r, -r.r * q, r.r * 2, r.r * 2 * q); c.restore(); }
        if (!r.hit && !hurt && Math.hypot((r.x - u.x) * 0.8, r.y - u.y) < r.r + 36) { r.hit = 1; hurt = 0.9; r.s = -260; r.w = 9; score = 0; }
        if (!r.done && !r.hit && r.x < u.x - 90) { r.done = 1; score++; }
      }
      rocks = rocks.filter((r) => r.x > -90 && r.x < W + 160);
      if (ok(I.ufo)) { c.save(); c.translate(u.x + (hurt ? Math.sin(t * 70) * 7 * hurt : 0), u.y); c.rotate(Math.max(-0.3, Math.min(0.3, (u.y - oy) * 0.03))); c.globalAlpha = hurt && t % 0.16 < 0.08 ? 0.5 : 1; c.drawImage(I.ufo, -90, -54, 180, 107); c.restore(); }
      osd(c, `ROCKS ${pad(score)}`, 28, 28);
      if (!p.on) osd(c, 'FLY THE COW', W / 2, H - 52, 18, 'center', '#fff');
    }, click() { return true; } };
  }

  function dark() {
    const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const b = buf.getContext('2d');
    // who hides on the cover, in its own 1280x720 pixels
    const hiding = [{ x: 228, y: 330, r: 110 }, { x: 1120, y: 500, r: 140 }, { x: 1135, y: 130, r: 110 }];
    const wide = H * 16 / 9, s = wide / 1280;
    let x = 320, y = 240, ox = -(wide - W) / 2, won = 0;
    const found = () => hiding.filter((h) => h.got).length;
    const hole = (cx, cy, r) => { const g = b.createRadialGradient(cx, cy, 10, cx, cy, r); g.addColorStop(0, '#000'); g.addColorStop(0.55, '#000d'); g.addColorStop(1, '#0000'); b.fillStyle = g; b.fillRect(cx - r, cy - r, r * 2, r * 2); };
    return { step(c, dt, p, t) {
      const tx = p.on ? p.x : 320 + Math.sin(t * 0.55) * 250, ty = p.on ? p.y : 235 + Math.sin(t * 0.9) * 110, k = Math.min(1, dt * 6);
      x += (tx - x) * k; y += (ty - y) * k; ox = -(x / W) * (wide - W);
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (!ok(I.dark)) return;
      c.globalAlpha = 0.55; c.drawImage(I.dark, ox, 0, wide, H); c.globalAlpha = 1;

      // the mask is the torch plus every spot already found
      b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H);
      hole(x, y, 150 + Math.sin(t * 13) * 3); for (const h of hiding) if (h.got) hole(ox + h.x * s, h.y * s, h.r * s * 1.3);
      if (won > 0) { b.fillStyle = '#000'; b.fillRect(0, 0, W, H); }

      // the cover is almost black, adding it to itself is what brings the hidden figures out
      b.globalCompositeOperation = 'source-in'; b.drawImage(I.dark, ox, 0, wide, H);
      b.globalCompositeOperation = 'lighter'; b.drawImage(buf, 0, 0); b.drawImage(buf, 0, 0); c.drawImage(buf, 0, 0);
      const l = c.createRadialGradient(x, y, 0, x, y, 150); l.addColorStop(0, '#ffe9a026'); l.addColorStop(1, '#ffe9a000'); c.fillStyle = l; c.fillRect(0, 0, W, H);

      c.lineWidth = 4; c.strokeStyle = '#ff5a4a';
      for (const h of hiding) if (h.got) { c.beginPath(); c.ellipse(ox + h.x * s, h.y * s, h.r * s, h.r * s * 0.9, 0, 0, TAU); c.stroke(); }
      osd(c, `FOUND ${found()}/3`, 28, 28);
      if (won > 0) { osd(c, 'YOU SURVIVED', W / 2, H - 52, 22, 'center', '#ff8a7a'); if (!(won = Math.max(0, won - dt))) hiding.forEach((h) => (h.got = 0)); }
      else if (!found()) osd(c, 'FIND ALL THE CHARACTERS', W / 2, H - 52, 18, 'center', '#c9bfc2');
    }, click(px, py) {
      // the view follows the torch, so the hit is measured where the view will settle
      const at = -(px / W) * (wide - W), h = !won && hiding.find((q) => !q.got && Math.hypot(at + q.x * s - px, q.y * s - py) < q.r * s);
      if (!h) return false;
      h.got = 1; if (found() === 3) won = 4; return true;
    } };
  }

  function catcher() {
    let bugs = Array.from({ length: 7 }, () => ({ x: rnd(230, W - 40), y: rnd(60, H - 140), a: rnd(0, 6) })), tongue = null, n = 0;
    const M = { x: 150, y: 330 };
    return { step(c, dt, p, t) {
      c.fillStyle = '#04100a'; c.fillRect(0, 0, W, H); c.fillStyle = '#0a2214'; c.fillRect(0, 392, W, H);
      for (const q of bugs) {
        q.a += rnd(-3, 3) * dt * 4; if (!q.got) { q.x += Math.cos(q.a) * 60 * dt; q.y += Math.sin(q.a) * 60 * dt; if (q.x < 220 || q.x > W - 30) q.a = Math.PI - q.a; if (q.y < 40 || q.y > 370) q.a = -q.a; q.x = Math.max(215, Math.min(W - 20, q.x)); q.y = Math.max(35, Math.min(375, q.y)); }
        const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 30); g.addColorStop(0, '#f4ffa0'); g.addColorStop(0.25, '#c8f04a88'); g.addColorStop(1, '#c8f04a00'); c.fillStyle = g; c.fillRect(q.x - 30, q.y - 30, 60, 60);
      }
      if (tongue) {
        tongue.t += dt * 5; const k = tongue.t < 1 ? tongue.t : Math.max(0, 2 - tongue.t), x = M.x + (tongue.x - M.x) * k, y = M.y + (tongue.y - M.y) * k;
        c.strokeStyle = '#ff7d9a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(M.x, M.y); c.lineTo(x, y); c.stroke(); c.fillStyle = '#ff5f84'; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill();
        for (const q of bugs) { if (!q.got && Math.hypot(q.x - x, q.y - y) < 32) q.got = 1; if (q.got) { q.x = x; q.y = y; } }
        if (tongue.t >= 2) { tongue = null; for (const q of bugs) if (q.got) { n++; Object.assign(q, { got: 0, x: rnd(300, W - 40), y: rnd(60, 340) }); } }
      }
      c.fillStyle = '#49c24f'; c.beginPath(); c.ellipse(70, 350, 74, 56, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(60, 330); c.quadraticCurveTo(70, 235, 104, 236); c.quadraticCurveTo(112, 285, 158, 322); c.quadraticCurveTo(160, 346, 120, 352); c.fill();
      c.fillStyle = '#8fe06a'; c.beginPath(); c.arc(108, 306, 20, 0, TAU); c.fill(); c.fillStyle = '#071008'; c.beginPath(); c.arc(p.on ? 114 : 110, 304, 10, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(106, 300, 3.5, 0, TAU); c.fill();
      osd(c, `CAUGHT ${pad(n)}`, 28, 28, 18, 'left', '#d9ff8a'); if (!n) osd(c, 'CLICK A LIGHT', W / 2, H - 52, 18, 'center', '#d9ff8a');
    }, click(x, y) { if (tongue) return false; tongue = { x, y, t: 0 }; return true; }, key() { const q = bugs[0]; return this.click(q.x, q.y); } };
  }

  window.TOYS = { idle: noDisc, fnaf, cow, dark, secret: catcher };
})();
