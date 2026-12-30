import { H, TAU, W, images, osd, pad, ready, rnd } from './common';
import type { Toy } from './common';

interface Head {
  x: number;
  y: number;
  s: number;
  life: number;
  r: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  t: number;
  c: string;
}

const BIT_COLOURS = ['#a04a1c', '#6e2d11', '#e08a4a', '#fff'];

function drawHead(c: CanvasRenderingContext2D, head: Head): void {
  const r = head.r * head.s;
  if (r <= 1 || !ready(images.fnaf)) return;
  c.save();
  c.beginPath();
  c.arc(head.x, head.y, r, 0, TAU);
  c.clip();
  c.drawImage(
    images.fnaf,
    head.x - r * 1.12,
    head.y - r * 1.12,
    r * 2.24,
    r * 2.24,
  );
  c.restore();
  c.lineWidth = 5;
  c.strokeStyle = '#000';
  c.beginPath();
  c.arc(head.x, head.y, r, 0, TAU);
  c.stroke();
}

function fnaf(): Toy {
  let head: Head | null = null;
  let pause = 0.3;
  let hits = 0;
  let bits: Bit[] = [];
  const spawn = (): Head => ({
    x: rnd(140, W - 140),
    y: rnd(170, H - 120),
    s: 0,
    life: rnd(1.5, 2.1),
    r: rnd(82, 118),
  });

  function hit(x: number, y: number): boolean {
    if (!head || Math.hypot(x - head.x, y - head.y) > head.r * 1.1)
      return false;
    hits++;
    for (let i = 0; i < 26; i++) {
      bits.push({
        x: head.x,
        y: head.y,
        vx: rnd(-420, 420),
        vy: rnd(-520, 80),
        r: rnd(6, 17),
        t: rnd(0.4, 0.9),
        c: BIT_COLOURS[i % 4]!,
      });
    }
    head = null;
    pause = 0.35;
    return true;
  }

  return {
    step(c, { dt, p }) {
      c.fillStyle = '#070506';
      c.fillRect(0, 0, W, H);
      const g = c.createRadialGradient(
        W / 2,
        H * 0.55,
        20,
        W / 2,
        H * 0.55,
        380,
      );
      g.addColorStop(0, '#3a1a10');
      g.addColorStop(1, '#070506');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      if (!head) {
        pause -= dt;
        if (pause <= 0 || p.still) head = spawn();
      }
      if (head) {
        head.life -= dt;
        head.s += ((head.life > 0.18 ? 1 : 0) - head.s) * Math.min(1, dt * 14);
        if (p.still) head.s = 1;
        drawHead(c, head);
        if (head.life <= 0) {
          head = null;
          pause = rnd(0.25, 0.7);
        }
      }
      bits = bits.filter((b) => (b.t -= dt) > 0);
      for (const b of bits) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 900 * dt;
        c.fillStyle = b.c;
        c.fillRect(b.x, b.y, b.r, b.r);
      }
      osd(c, `HITS ${pad(hits)}`, { x: 28, y: 28 });
      if (!hits) {
        osd(c, 'CLICK THE BEAR', {
          x: W / 2,
          y: H - 52,
          align: 'center',
          col: '#ffb07a',
        });
      }
    },
    click: hit,
    key: () => head !== null && hit(head.x, head.y),
  };
}

export default fnaf;
