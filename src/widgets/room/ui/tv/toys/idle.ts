import { HEIGHT, WIDTH, toyImages, drawLabel, ready } from './common';
import type { Toy } from './common';
import { fillScreen, verticalGradient } from './shapes';

function drawHint(ctx: CanvasRenderingContext2D): void {
  drawLabel(ctx, 'PICK A BOX', {
    x: WIDTH / 2,
    y: HEIGHT - 52,
    size: 20,
    align: 'center',
    color: '#cfe6f2',
  });
}

// the logo bouncing around a TV with no disc
function noDisc(): Toy {
  const colors = ['#7ddc5a', '#ffb43c', '#ff6a4d', '#5aa6ff', '#ecdf3c'];
  const logo = document.createElement('canvas');
  logo.width = logo.height = 150;
  let x = 90;
  let y = 110;
  let vx = 92;
  let vy = 70;
  let bounces = 0;
  let painted = -1;

  function paintLogo(): void {
    const paint = logo.getContext('2d')!;
    paint.clearRect(0, 0, 150, 150);
    paint.globalCompositeOperation = 'source-over';
    paint.drawImage(toyImages.logo, 0, 0, 148, 150);
    paint.globalCompositeOperation = 'source-in';
    paint.fillStyle = colors[bounces % colors.length]!;
    paint.fillRect(0, 0, 150, 150);
    painted = bounces;
  }

  function bounce(dt: number): void {
    x += vx * dt;
    y += vy * dt;
    if (x < 14 || x > WIDTH - 164) {
      vx *= -1;
      x = Math.max(14, Math.min(WIDTH - 164, x));
      bounces++;
    }
    if (y < 14 || y > HEIGHT - 164) {
      vy *= -1;
      y = Math.max(14, Math.min(HEIGHT - 164, y));
      bounces++;
    }
  }

  return {
    step(ctx, { dt, pointer, time }) {
      bounce(dt);
      fillScreen(ctx, verticalGradient(ctx, '#0d2230', '#08131c'));
      if (ready(toyImages.logo) && painted !== bounces) paintLogo();
      ctx.drawImage(logo, x, y);
      drawLabel(ctx, 'NO DISC', { x: 28, y: 28, color: '#cfe6f2' });
      // the hint blinks, unless motion is turned off
      if (pointer.still || time % 1.6 <= 1.1) drawHint(ctx);
    },
    click() {
      vx *= -1;
      bounces++;
      return false;
    },
  };
}

export default noDisc;
