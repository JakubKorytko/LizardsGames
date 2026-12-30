import { HEIGHT, TAU, WIDTH, drawLabel, pad, random } from './common';
import type { Frame, Toy } from './common';
import { fillCircle, fillScreen, haloGradient } from './shapes';

interface Bug {
  x: number;
  y: number;
  angle: number;
  caught?: boolean;
}

const MOUTH = { x: 150, y: 330 };
const BUG_COUNT = 7;
const CATCH_RADIUS = 32;
// out and back counts as 2, this is how much of it passes in a second
const TONGUE_SPEED = 5;

function drift(bug: Bug, dt: number): void {
  bug.x += Math.cos(bug.angle) * 60 * dt;
  bug.y += Math.sin(bug.angle) * 60 * dt;
  if (bug.x < 220 || bug.x > WIDTH - 30) bug.angle = Math.PI - bug.angle;
  if (bug.y < 40 || bug.y > 370) bug.angle = -bug.angle;
  bug.x = Math.max(215, Math.min(WIDTH - 20, bug.x));
  bug.y = Math.max(35, Math.min(375, bug.y));
}

function drawNight(ctx: CanvasRenderingContext2D): void {
  fillScreen(ctx, '#04100a');
  // the ground
  ctx.fillStyle = '#0a2214';
  ctx.fillRect(0, 392, WIDTH, HEIGHT);
}

function drawBug(ctx: CanvasRenderingContext2D, bug: Bug): void {
  const halo = { x: bug.x, y: bug.y, inner: 0, outer: 30 };
  ctx.fillStyle = haloGradient(ctx, halo, [
    [0, '#f4ffa0'],
    [0.25, '#c8f04a88'],
    [1, '#c8f04a00'],
  ]);
  ctx.fillRect(bug.x - 30, bug.y - 30, 60, 60);
}

function drawBody(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#49c24f';
  ctx.beginPath();
  ctx.ellipse(70, 350, 74, 56, 0, 0, TAU);
  ctx.fill();
}

function drawNeck(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(60, 330);
  ctx.quadraticCurveTo(70, 235, 104, 236);
  ctx.quadraticCurveTo(112, 285, 158, 322);
  ctx.quadraticCurveTo(160, 346, 120, 352);
  ctx.fill();
}

function drawEye(ctx: CanvasRenderingContext2D, watching: boolean): void {
  fillCircle(ctx, [108, 306, 20], '#8fe06a');
  // the pupil turns to the visitor, then the glint on it
  fillCircle(ctx, [watching ? 114 : 110, 304, 10], '#071008');
  fillCircle(ctx, [106, 300, 3.5], '#fff');
}

function drawMascot(ctx: CanvasRenderingContext2D, watching: boolean): void {
  drawBody(ctx);
  drawNeck(ctx);
  drawEye(ctx, watching);
}

function drawTongue(
  ctx: CanvasRenderingContext2D,
  tip: { x: number; y: number },
): void {
  ctx.strokeStyle = '#ff7d9a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(MOUTH.x, MOUTH.y);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  fillCircle(ctx, [tip.x, tip.y, 12], '#ff5f84');
}

// the secret channel
function catcher(): Toy {
  const bugs: Bug[] = Array.from({ length: BUG_COUNT }, () => ({
    x: random(230, WIDTH - 40),
    y: random(60, HEIGHT - 140),
    angle: random(0, 6),
  }));
  let tongue: { x: number; y: number; progress: number } | null = null;
  let score = 0;

  // where the tongue ends right now, on its way out or back
  function stretch(dt: number): { x: number; y: number } {
    const lick = tongue!;
    lick.progress += dt * TONGUE_SPEED;
    const reach =
      lick.progress < 1 ? lick.progress : Math.max(0, 2 - lick.progress);
    return {
      x: MOUTH.x + (lick.x - MOUTH.x) * reach,
      y: MOUTH.y + (lick.y - MOUTH.y) * reach,
    };
  }

  // bugs the tip touches ride back with it
  function grab(tip: { x: number; y: number }): void {
    for (const bug of bugs) {
      const reach = Math.hypot(bug.x - tip.x, bug.y - tip.y);
      if (!bug.caught && reach < CATCH_RADIUS) bug.caught = true;
      if (bug.caught) Object.assign(bug, tip);
    }
  }

  // every bug brought home counts and a new one shows up
  function swallow(): void {
    tongue = null;
    for (const bug of bugs) {
      if (!bug.caught) continue;
      score++;
      Object.assign(bug, {
        caught: false,
        x: random(300, WIDTH - 40),
        y: random(60, 340),
      });
    }
  }

  function lick(ctx: CanvasRenderingContext2D, dt: number): void {
    if (!tongue) return;
    const tip = stretch(dt);
    drawTongue(ctx, tip);
    grab(tip);
    if (tongue.progress >= 2) swallow();
  }

  function shoot(x: number, y: number): boolean {
    if (tongue) return false;
    tongue = { x, y, progress: 0 };
    return true;
  }

  function moveBugs(dt: number): void {
    for (const bug of bugs) {
      bug.angle += random(-3, 3) * dt * 4;
      if (!bug.caught) drift(bug, dt);
    }
  }

  function drawScore(ctx: CanvasRenderingContext2D): void {
    const color = '#d9ff8a';
    drawLabel(ctx, `CAUGHT ${pad(score)}`, { x: 28, y: 28, color });
    if (score) return;
    drawLabel(ctx, 'CLICK A LIGHT', {
      x: WIDTH / 2,
      y: HEIGHT - 52,
      align: 'center',
      color,
    });
  }

  return {
    step(ctx, { dt, pointer }: Frame) {
      drawNight(ctx);
      moveBugs(dt);
      for (const bug of bugs) drawBug(ctx, bug);
      lick(ctx, dt);
      drawMascot(ctx, pointer.on);
      drawScore(ctx);
    },
    click: shoot,
    key: () => shoot(bugs[0]!.x, bugs[0]!.y),
  };
}

export default catcher;
