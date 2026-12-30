import { H, W, images, osd, ready } from './common';
import type { Toy } from './common';

// the logo bouncing around a TV with no disc
function noDisc(): Toy {
  const colours = ['#7ddc5a', '#ffb43c', '#ff6a4d', '#5aa6ff', '#ecdf3c'];
  const buf = document.createElement('canvas');
  buf.width = buf.height = 150;
  let x = 90;
  let y = 110;
  let vx = 92;
  let vy = 70;
  let n = 0;
  let painted = -1;

  function paintLogo(): void {
    const b = buf.getContext('2d')!;
    b.clearRect(0, 0, 150, 150);
    b.globalCompositeOperation = 'source-over';
    b.drawImage(images.logo, 0, 0, 148, 150);
    b.globalCompositeOperation = 'source-in';
    b.fillStyle = colours[n % colours.length]!;
    b.fillRect(0, 0, 150, 150);
    painted = n;
  }

  function bounce(dt: number): void {
    x += vx * dt;
    y += vy * dt;
    if (x < 14 || x > W - 164) {
      vx *= -1;
      x = Math.max(14, Math.min(W - 164, x));
      n++;
    }
    if (y < 14 || y > H - 164) {
      vy *= -1;
      y = Math.max(14, Math.min(H - 164, y));
      n++;
    }
  }

  return {
    step(c, { dt, p, t }) {
      bounce(dt);
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0d2230');
      g.addColorStop(1, '#08131c');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      if (ready(images.logo) && painted !== n) paintLogo();
      c.drawImage(buf, x, y);
      osd(c, 'NO DISC', { x: 28, y: 28, col: '#cfe6f2' });
      if (!p.still && t % 1.6 > 1.1) return;
      osd(c, 'PICK A BOX', {
        x: W / 2,
        y: H - 52,
        size: 20,
        align: 'center',
        col: '#cfe6f2',
      });
    },
    click() {
      vx *= -1;
      n++;
      return false;
    },
  };
}

export default noDisc;
