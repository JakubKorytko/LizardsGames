import { H, TAU, W, osd, pad, rnd } from './common';
import type { Frame, Toy } from './common';

interface Bug {
  x: number;
  y: number;
  a: number;
  got?: boolean;
}

const MOUTH = { x: 150, y: 330 };

function drift(q: Bug, dt: number): void {
  q.x += Math.cos(q.a) * 60 * dt;
  q.y += Math.sin(q.a) * 60 * dt;
  if (q.x < 220 || q.x > W - 30) q.a = Math.PI - q.a;
  if (q.y < 40 || q.y > 370) q.a = -q.a;
  q.x = Math.max(215, Math.min(W - 20, q.x));
  q.y = Math.max(35, Math.min(375, q.y));
}

function drawBug(c: CanvasRenderingContext2D, q: Bug): void {
  const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 30);
  g.addColorStop(0, '#f4ffa0');
  g.addColorStop(0.25, '#c8f04a88');
  g.addColorStop(1, '#c8f04a00');
  c.fillStyle = g;
  c.fillRect(q.x - 30, q.y - 30, 60, 60);
}

function drawMascot(c: CanvasRenderingContext2D, watching: boolean): void {
  c.fillStyle = '#49c24f';
  c.beginPath();
  c.ellipse(70, 350, 74, 56, 0, 0, TAU);
  c.fill();
  c.beginPath();
  c.moveTo(60, 330);
  c.quadraticCurveTo(70, 235, 104, 236);
  c.quadraticCurveTo(112, 285, 158, 322);
  c.quadraticCurveTo(160, 346, 120, 352);
  c.fill();
  c.fillStyle = '#8fe06a';
  c.beginPath();
  c.arc(108, 306, 20, 0, TAU);
  c.fill();
  c.fillStyle = '#071008';
  c.beginPath();
  c.arc(watching ? 114 : 110, 304, 10, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(106, 300, 3.5, 0, TAU);
  c.fill();
}

// the secret channel
function catcher(): Toy {
  const bugs: Bug[] = Array.from({ length: 7 }, () => ({
    x: rnd(230, W - 40),
    y: rnd(60, H - 140),
    a: rnd(0, 6),
  }));
  let tongue: { x: number; y: number; t: number } | null = null;
  let n = 0;

  function lick(c: CanvasRenderingContext2D, dt: number): void {
    if (!tongue) return;
    tongue.t += dt * 5;
    const k = tongue.t < 1 ? tongue.t : Math.max(0, 2 - tongue.t);
    const x = MOUTH.x + (tongue.x - MOUTH.x) * k;
    const y = MOUTH.y + (tongue.y - MOUTH.y) * k;
    c.strokeStyle = '#ff7d9a';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(MOUTH.x, MOUTH.y);
    c.lineTo(x, y);
    c.stroke();
    c.fillStyle = '#ff5f84';
    c.beginPath();
    c.arc(x, y, 12, 0, TAU);
    c.fill();
    for (const q of bugs) {
      if (!q.got && Math.hypot(q.x - x, q.y - y) < 32) q.got = true;
      if (q.got) Object.assign(q, { x, y });
    }
    if (tongue.t < 2) return;
    tongue = null;
    for (const q of bugs) {
      if (!q.got) continue;
      n++;
      Object.assign(q, { got: false, x: rnd(300, W - 40), y: rnd(60, 340) });
    }
  }

  function shoot(x: number, y: number): boolean {
    if (tongue) return false;
    tongue = { x, y, t: 0 };
    return true;
  }

  return {
    step(c, { dt, p }: Frame) {
      c.fillStyle = '#04100a';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#0a2214';
      c.fillRect(0, 392, W, H);
      for (const q of bugs) {
        q.a += rnd(-3, 3) * dt * 4;
        if (!q.got) drift(q, dt);
        drawBug(c, q);
      }
      lick(c, dt);
      drawMascot(c, p.on);
      osd(c, `CAUGHT ${pad(n)}`, { x: 28, y: 28, col: '#d9ff8a' });
      if (!n) {
        osd(c, 'CLICK A LIGHT', {
          x: W / 2,
          y: H - 52,
          align: 'center',
          col: '#d9ff8a',
        });
      }
    },
    click: shoot,
    key: () => shoot(bugs[0]!.x, bugs[0]!.y),
  };
}

export default catcher;
