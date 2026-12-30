import { H, TAU, W, images, osd, ready } from './common';
import type { Toy } from './common';

interface Hider {
  x: number;
  y: number;
  r: number;
  got?: boolean;
}

function dark(): Toy {
  const buf = document.createElement('canvas');
  buf.width = W;
  buf.height = H;
  const b = buf.getContext('2d')!;
  // who hides on the cover, in its own 1280x720 pixels
  const hiding: Hider[] = [
    { x: 228, y: 330, r: 110 },
    { x: 1120, y: 500, r: 140 },
    { x: 1135, y: 130, r: 110 },
  ];
  const wide = (H * 16) / 9;
  const s = wide / 1280;
  let x = 320;
  let y = 240;
  let ox = -(wide - W) / 2;
  let won = 0;
  const found = () => hiding.filter((h) => h.got).length;

  function hole(cx: number, cy: number, r: number): void {
    const g = b.createRadialGradient(cx, cy, 10, cx, cy, r);
    g.addColorStop(0, '#000');
    g.addColorStop(0.55, '#000d');
    g.addColorStop(1, '#0000');
    b.fillStyle = g;
    b.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // the mask is the torch plus every spot already found
  function reveal(c: CanvasRenderingContext2D, t: number): void {
    b.globalCompositeOperation = 'source-over';
    b.clearRect(0, 0, W, H);
    hole(x, y, 150 + Math.sin(t * 13) * 3);
    for (const h of hiding)
      if (h.got) hole(ox + h.x * s, h.y * s, h.r * s * 1.3);
    if (won > 0) {
      b.fillStyle = '#000';
      b.fillRect(0, 0, W, H);
    }

    // the cover is almost black, adding it to itself is what brings the hidden figures out
    b.globalCompositeOperation = 'source-in';
    b.drawImage(images.dark, ox, 0, wide, H);
    b.globalCompositeOperation = 'lighter';
    b.drawImage(buf, 0, 0);
    b.drawImage(buf, 0, 0);
    c.drawImage(buf, 0, 0);
  }

  function marks(c: CanvasRenderingContext2D, dt: number): void {
    c.lineWidth = 4;
    c.strokeStyle = '#ff5a4a';
    for (const h of hiding) {
      if (!h.got) continue;
      c.beginPath();
      c.ellipse(ox + h.x * s, h.y * s, h.r * s, h.r * s * 0.9, 0, 0, TAU);
      c.stroke();
    }
    osd(c, `FOUND ${found()}/3`, { x: 28, y: 28 });
    const bottom = { x: W / 2, y: H - 52, align: 'center' as const };
    if (won > 0) {
      osd(c, 'YOU SURVIVED', { ...bottom, size: 22, col: '#ff8a7a' });
      won = Math.max(0, won - dt);
      if (!won) hiding.forEach((h) => (h.got = false));
    } else if (!found()) {
      osd(c, 'FIND ALL THE CHARACTERS', { ...bottom, col: '#c9bfc2' });
    }
  }

  return {
    step(c, { dt, p, t }) {
      const tx = p.on ? p.x : 320 + Math.sin(t * 0.55) * 250;
      const ty = p.on ? p.y : 235 + Math.sin(t * 0.9) * 110;
      const k = Math.min(1, dt * 6);
      x += (tx - x) * k;
      y += (ty - y) * k;
      ox = -(x / W) * (wide - W);
      c.fillStyle = '#000';
      c.fillRect(0, 0, W, H);
      if (!ready(images.dark)) return;
      c.globalAlpha = 0.55;
      c.drawImage(images.dark, ox, 0, wide, H);
      c.globalAlpha = 1;
      reveal(c, t);
      const l = c.createRadialGradient(x, y, 0, x, y, 150);
      l.addColorStop(0, '#ffe9a026');
      l.addColorStop(1, '#ffe9a000');
      c.fillStyle = l;
      c.fillRect(0, 0, W, H);
      marks(c, dt);
    },
    click(px, py) {
      if (won) return false;
      // the view follows the torch, so the hit is measured where the view will settle
      const at = -(px / W) * (wide - W);
      const h = hiding.find(
        (q) => !q.got && Math.hypot(at + q.x * s - px, q.y * s - py) < q.r * s,
      );
      if (!h) return false;
      h.got = true;
      if (found() === 3) won = 4;
      return true;
    },
  };
}

export default dark;
