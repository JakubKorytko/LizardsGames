import {
  HEIGHT,
  TAU,
  WIDTH,
  toyImages,
  drawLabel,
  pad,
  ready,
  random,
} from './common';
import type { Toy } from './common';
import { fillScreen, haloGradient } from './shapes';

interface Head {
  x: number;
  y: number;
  scale: number;
  life: number;
  radius: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
}

const BIT_COLORS = ['#a04a1c', '#6e2d11', '#e08a4a', '#fff'];

const BITS_PER_HIT = 26;
const BIT_GRAVITY = 900;
// the head starts to shrink this long before it is gone
const SHRINK_SECONDS = 0.18;

function drawRoom(ctx: CanvasRenderingContext2D): void {
  fillScreen(ctx, '#070506');
  const lamp = { x: WIDTH / 2, y: HEIGHT * 0.55, inner: 20, outer: 380 };
  const glow = haloGradient(ctx, lamp, [
    [0, '#3a1a10'],
    [1, '#070506'],
  ]);
  fillScreen(ctx, glow);
}

function traceCircle(
  ctx: CanvasRenderingContext2D,
  head: Head,
  radius: number,
) {
  ctx.beginPath();
  ctx.arc(head.x, head.y, radius, 0, TAU);
}

function drawHead(ctx: CanvasRenderingContext2D, head: Head): void {
  const radius = head.radius * head.scale;
  if (radius <= 1 || !ready(toyImages.fnaf)) return;
  // the cover art, cut to a circle
  ctx.save();
  traceCircle(ctx, head, radius);
  ctx.clip();
  ctx.drawImage(
    toyImages.fnaf,
    head.x - radius * 1.12,
    head.y - radius * 1.12,
    radius * 2.24,
    radius * 2.24,
  );
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#000';
  traceCircle(ctx, head, radius);
  ctx.stroke();
}

function moveBit(bit: Bit, dt: number): void {
  bit.x += bit.vx * dt;
  bit.y += bit.vy * dt;
  bit.vy += BIT_GRAVITY * dt;
}

function drawBit(ctx: CanvasRenderingContext2D, bit: Bit): void {
  ctx.fillStyle = bit.color;
  ctx.fillRect(bit.x, bit.y, bit.size, bit.size);
}

function fnaf(): Toy {
  let head: Head | null = null;
  let pause = 0.3;
  let hits = 0;
  let bits: Bit[] = [];
  const spawn = (): Head => ({
    x: random(140, WIDTH - 140),
    y: random(170, HEIGHT - 120),
    scale: 0,
    life: random(1.5, 2.1),
    radius: random(82, 118),
  });

  function hit(x: number, y: number): boolean {
    if (!head || Math.hypot(x - head.x, y - head.y) > head.radius * 1.1)
      return false;
    hits++;
    for (let i = 0; i < BITS_PER_HIT; i++) {
      bits.push({
        x: head.x,
        y: head.y,
        vx: random(-420, 420),
        vy: random(-520, 80),
        size: random(6, 17),
        life: random(0.4, 0.9),
        color: BIT_COLORS[i % 4]!,
      });
    }
    head = null;
    pause = 0.35;
    return true;
  }

  function ageHead(dt: number, still: boolean): void {
    if (!head) {
      pause -= dt;
      if (pause <= 0 || still) head = spawn();
    }
    if (!head) return;
    head.life -= dt;
    const size = head.life > SHRINK_SECONDS ? 1 : 0;
    head.scale += (size - head.scale) * Math.min(1, dt * 14);
    if (still) head.scale = 1;
  }

  function dropExpiredHead(): void {
    if (!head || head.life > 0) return;
    head = null;
    pause = random(0.25, 0.7);
  }

  function drawScore(ctx: CanvasRenderingContext2D): void {
    drawLabel(ctx, `HITS ${pad(hits)}`, { x: 28, y: 28 });
    if (hits) return;
    drawLabel(ctx, 'CLICK THE BEAR', {
      x: WIDTH / 2,
      y: HEIGHT - 52,
      align: 'center',
      color: '#ffb07a',
    });
  }

  return {
    step(ctx, { dt, pointer }) {
      drawRoom(ctx);
      ageHead(dt, pointer.still);
      if (head) drawHead(ctx, head);
      dropExpiredHead();

      bits = bits.filter((bit) => (bit.life -= dt) > 0);
      for (const bit of bits) moveBit(bit, dt);
      for (const bit of bits) drawBit(ctx, bit);
      drawScore(ctx);
    },
    click: hit,
    key: () => head !== null && hit(head.x, head.y),
  };
}

export default fnaf;
