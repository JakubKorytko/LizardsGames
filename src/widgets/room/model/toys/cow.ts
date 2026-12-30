import { H, W, images, osd, pad, ready, rnd } from './common';
import type { Frame, Toy } from './common';

interface Rock {
  i: HTMLImageElement;
  x: number;
  y: number;
  r: number;
  a: number;
  s: number;
  w: number;
  hit?: boolean;
  done?: boolean;
}

const HILLS = [
  { col: '#6d4a22', base: 372, height: 20, speed: 0.6 },
  { col: '#8f622a', base: 392, height: 17, speed: 1 },
  { col: '#b87c2f', base: 424, height: 14, speed: 1.5 },
];

function drawLand(c: CanvasRenderingContext2D, scroll: number): void {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d98422');
  g.addColorStop(1, '#e8a730');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#e8dca0';
  c.beginPath();
  c.moveTo(330, 0);
  c.quadraticCurveTo(230, 200, 240, H);
  c.lineTo(350, H);
  c.quadraticCurveTo(360, 160, 500, 0);
  c.fill();
  for (const { col, base, height, speed } of HILLS) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) {
      c.lineTo(x, base + Math.sin((x + scroll * speed) / 95) * height);
    }
    c.lineTo(W, H);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#1a0f05';
    c.stroke();
  }
}

function drawRock(c: CanvasRenderingContext2D, rock: Rock): void {
  if (!ready(rock.i)) return;
  c.save();
  c.translate(rock.x, rock.y);
  c.rotate(rock.a);
  const q = rock.i.height / rock.i.width;
  c.drawImage(rock.i, -rock.r, -rock.r * q, rock.r * 2, rock.r * 2 * q);
  c.restore();
}

function newRock(): Rock {
  const i = [images.ra, images.rb, images.rc][(Math.random() * 3) | 0]!;
  return {
    i,
    x: W + 90,
    y: rnd(50, H - 60),
    r: rnd(28, 52),
    a: rnd(0, 6),
    s: rnd(170, 290),
    w: rnd(-1.4, 1.4),
  };
}

const parked = (): Rock[] => [
  { i: images.rb, x: 480, y: 130, r: 56, a: 0, s: 0, w: 0 },
  { i: images.ra, x: 420, y: 350, r: 40, a: 1, s: 0, w: 0 },
];

function cow(): Toy {
  const ufo = { x: 190, y: 220 };
  let rocks: Rock[] = [];
  let next = 0.4;
  let score = 0;
  let hurt = 0;
  let scroll = 0;

  // without a pointer the ship dodges by itself
  function heading({ p, t }: Frame) {
    if (p.on) return { x: p.x, y: p.y };
    const near = rocks.find(
      (q) =>
        q.x > ufo.x - 40 &&
        q.x < ufo.x + 300 &&
        Math.abs(q.y - ufo.y) < q.r + 80,
    );
    if (!near) return { x: 190, y: 215 + Math.sin(t * 1.3) * 60 };
    return {
      x: 190,
      y: near.y > ufo.y ? near.y - near.r - 100 : near.y + near.r + 100,
    };
  }

  function moveRocks(c: CanvasRenderingContext2D, dt: number): void {
    for (const r of rocks) {
      r.x -= r.s * dt;
      r.a += r.w * dt;
      drawRock(c, r);
      if (
        !r.hit &&
        !hurt &&
        Math.hypot((r.x - ufo.x) * 0.8, r.y - ufo.y) < r.r + 36
      ) {
        r.hit = true;
        hurt = 0.9;
        r.s = -260;
        r.w = 9;
        score = 0;
      }
      if (!r.done && !r.hit && r.x < ufo.x - 90) {
        r.done = true;
        score++;
      }
    }
    rocks = rocks.filter((r) => r.x > -90 && r.x < W + 160);
  }

  function drawUfo(
    c: CanvasRenderingContext2D,
    climb: number,
    t: number,
  ): void {
    if (!ready(images.ufo)) return;
    c.save();
    c.translate(ufo.x + (hurt ? Math.sin(t * 70) * 7 * hurt : 0), ufo.y);
    c.rotate(Math.max(-0.3, Math.min(0.3, climb * 0.03)));
    c.globalAlpha = hurt && t % 0.16 < 0.08 ? 0.5 : 1;
    c.drawImage(images.ufo, -90, -54, 180, 107);
    c.restore();
  }

  return {
    step(c, frame) {
      const { dt, p, t } = frame;
      scroll += dt * 90;
      drawLand(c, scroll);
      const to = heading(frame);
      const k = Math.min(1, dt * 5);
      const before = ufo.y;
      ufo.x += (Math.max(90, Math.min(W - 90, to.x)) - ufo.x) * k;
      ufo.y += (Math.max(70, Math.min(H - 80, to.y)) - ufo.y) * k;
      if ((next -= dt) < 0) {
        next = rnd(0.75, 1.3);
        rocks.push(newRock());
      }
      if (p.still && !rocks.length) rocks.push(...parked());
      hurt = Math.max(0, hurt - dt);
      moveRocks(c, dt);
      drawUfo(c, ufo.y - before, t);
      osd(c, `ROCKS ${pad(score)}`, { x: 28, y: 28 });
      if (!p.on)
        osd(c, 'FLY THE COW', { x: W / 2, y: H - 52, align: 'center' });
    },
    click: () => true,
  };
}

export default cow;
