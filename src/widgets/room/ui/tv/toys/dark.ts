import { HEIGHT, TAU, WIDTH, toyImages, drawLabel, ready } from './common';
import type { Frame, Toy } from './common';
import { fillScreen, haloGradient } from './shapes';

interface Hider {
  x: number;
  y: number;
  radius: number;
  seen?: boolean;
}

const TORCH_RADIUS = 150;
// how long the win stays on screen before the game starts over
const WIN_SECONDS = 4;

function dark(): Toy {
  const mask = document.createElement('canvas');
  mask.width = WIDTH;
  mask.height = HEIGHT;
  const maskCtx = mask.getContext('2d')!;
  // who hides on the cover, in its own 1280x720 pixels
  const hiding: Hider[] = [
    { x: 228, y: 330, radius: 110 },
    { x: 1120, y: 500, radius: 140 },
    { x: 1135, y: 130, radius: 110 },
  ];
  const wide = (HEIGHT * 16) / 9;
  const scale = wide / 1280;
  let x = 320;
  let y = 240;
  let offsetX = -(wide - WIDTH) / 2;
  let winTime = 0;
  const found = () => hiding.filter((spot) => spot.seen).length;

  // a soft round opening in the dark
  function hole(cx: number, cy: number, radius: number): void {
    const edge = { x: cx, y: cy, inner: 10, outer: radius };
    maskCtx.fillStyle = haloGradient(maskCtx, edge, [
      [0, '#000'],
      [0.55, '#000d'],
      [1, '#0000'],
    ]);
    maskCtx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  function cutHoles(time: number): void {
    maskCtx.globalCompositeOperation = 'source-over';
    maskCtx.clearRect(0, 0, WIDTH, HEIGHT);
    hole(x, y, TORCH_RADIUS + Math.sin(time * 13) * 3);
    for (const spot of hiding)
      if (spot.seen)
        hole(
          offsetX + spot.x * scale,
          spot.y * scale,
          spot.radius * scale * 1.3,
        );
    if (winTime > 0) fillScreen(maskCtx, '#000');
  }

  // the mask is the torch plus every spot already found
  function reveal(ctx: CanvasRenderingContext2D, time: number): void {
    cutHoles(time);

    // the cover is almost black, adding it to itself is what brings the hidden figures out
    maskCtx.globalCompositeOperation = 'source-in';
    maskCtx.drawImage(toyImages.dark, offsetX, 0, wide, HEIGHT);
    maskCtx.globalCompositeOperation = 'lighter';
    maskCtx.drawImage(mask, 0, 0);
    maskCtx.drawImage(mask, 0, 0);
    ctx.drawImage(mask, 0, 0);
  }

  function drawRings(ctx: CanvasRenderingContext2D): void {
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ff5a4a';
    for (const spot of hiding) {
      if (!spot.seen) continue;
      const ring = spot.radius * scale;
      ctx.beginPath();
      ctx.ellipse(
        offsetX + spot.x * scale,
        spot.y * scale,
        ring,
        ring * 0.9,
        0,
        0,
        TAU,
      );
      ctx.stroke();
    }
  }

  function drawStatus(ctx: CanvasRenderingContext2D): void {
    drawLabel(ctx, `FOUND ${found()}/${hiding.length}`, { x: 28, y: 28 });
    const bottom = { x: WIDTH / 2, y: HEIGHT - 52, align: 'center' as const };
    if (winTime > 0) {
      const won = { ...bottom, size: 22, color: '#ff8a7a' };
      drawLabel(ctx, 'YOU SURVIVED', won);
    } else if (!found()) {
      const hint = { ...bottom, color: '#c9bfc2' };
      drawLabel(ctx, 'FIND ALL THE CHARACTERS', hint);
    }
  }

  function countDownWin(dt: number): void {
    if (winTime <= 0) return;
    winTime = Math.max(0, winTime - dt);
    if (!winTime) hiding.forEach((spot) => (spot.seen = false));
  }

  // without a pointer the torch wanders by itself
  function moveTorch({ dt, pointer, time }: Frame): void {
    const targetX = pointer.on ? pointer.x : 320 + Math.sin(time * 0.55) * 250;
    const targetY = pointer.on ? pointer.y : 235 + Math.sin(time * 0.9) * 110;
    const ease = Math.min(1, dt * 6);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    offsetX = -(x / WIDTH) * (wide - WIDTH);
  }

  function drawCover(ctx: CanvasRenderingContext2D): void {
    ctx.globalAlpha = 0.55;
    ctx.drawImage(toyImages.dark, offsetX, 0, wide, HEIGHT);
    ctx.globalAlpha = 1;
  }

  function drawTorchLight(ctx: CanvasRenderingContext2D): void {
    const torch = { x, y, inner: 0, outer: TORCH_RADIUS };
    const light = haloGradient(ctx, torch, [
      [0, '#ffe9a026'],
      [1, '#ffe9a000'],
    ]);
    fillScreen(ctx, light);
  }

  return {
    step(ctx, frame) {
      moveTorch(frame);
      fillScreen(ctx, '#000');
      if (!ready(toyImages.dark)) return;
      drawCover(ctx);
      reveal(ctx, frame.time);
      drawTorchLight(ctx);
      drawRings(ctx);
      drawStatus(ctx);
      countDownWin(frame.dt);
    },
    click(px, py) {
      if (winTime) return false;
      // the view follows the torch, so the hit is measured where the view will settle
      const at = -(px / WIDTH) * (wide - WIDTH);
      const spot = hiding.find(
        (hider) =>
          !hider.seen &&
          Math.hypot(at + hider.x * scale - px, hider.y * scale - py) <
            hider.radius * scale,
      );
      if (!spot) return false;
      spot.seen = true;
      if (found() === hiding.length) winTime = WIN_SECONDS;
      return true;
    },
  };
}

export default dark;
