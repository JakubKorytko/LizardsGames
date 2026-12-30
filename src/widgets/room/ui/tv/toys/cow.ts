import {
  HEIGHT,
  WIDTH,
  toyImages,
  drawLabel,
  pad,
  ready,
  random,
} from './common';
import type { Frame, Toy } from './common';
import { fillScreen, verticalGradient } from './shapes';

interface Rock {
  image: HTMLImageElement;
  x: number;
  y: number;
  radius: number;
  angle: number;
  speed: number;
  spin: number;
  crashed?: boolean;
  dodged?: boolean;
}

const HILLS = [
  { color: '#6d4a22', base: 372, height: 20, speed: 0.6 },
  { color: '#8f622a', base: 392, height: 17, speed: 1 },
  { color: '#b87c2f', base: 424, height: 14, speed: 1.5 },
];

// how long the ship shakes after a crash, no other crash counts meanwhile
const CRASH_SECONDS = 0.9;
const SHIP_HIT_RADIUS = 36;
// how quickly the ship closes on where it is heading
const SHIP_PULL = 5;

function drawRoad(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#e8dca0';
  ctx.beginPath();
  ctx.moveTo(330, 0);
  ctx.quadraticCurveTo(230, 200, 240, HEIGHT);
  ctx.lineTo(350, HEIGHT);
  ctx.quadraticCurveTo(360, 160, 500, 0);
  ctx.fill();
}

// one wavy ridge with a dark outline along its top
function drawHill(
  ctx: CanvasRenderingContext2D,
  { color, base, height, speed }: (typeof HILLS)[number],
  scroll: number,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  for (let x = 0; x <= WIDTH; x += 16) {
    ctx.lineTo(x, base + Math.sin((x + scroll * speed) / 95) * height);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1a0f05';
  ctx.stroke();
}

function drawLand(ctx: CanvasRenderingContext2D, scroll: number): void {
  fillScreen(ctx, verticalGradient(ctx, '#d98422', '#e8a730'));
  drawRoad(ctx);
  for (const hill of HILLS) drawHill(ctx, hill, scroll);
}

function drawRock(ctx: CanvasRenderingContext2D, rock: Rock): void {
  if (!ready(rock.image)) return;
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.angle);
  const ratio = rock.image.height / rock.image.width;
  ctx.drawImage(
    rock.image,
    -rock.radius,
    -rock.radius * ratio,
    rock.radius * 2,
    rock.radius * 2 * ratio,
  );
  ctx.restore();
}

function newRock(): Rock {
  const image = [toyImages.rockA, toyImages.rockB, toyImages.rockC][
    (Math.random() * 3) | 0
  ]!;
  return {
    image,
    x: WIDTH + 90,
    y: random(50, HEIGHT - 60),
    radius: random(28, 52),
    angle: random(0, 6),
    speed: random(170, 290),
    spin: random(-1.4, 1.4),
  };
}

const parked = (): Rock[] => [
  {
    image: toyImages.rockB,
    x: 480,
    y: 130,
    radius: 56,
    angle: 0,
    speed: 0,
    spin: 0,
  },
  {
    image: toyImages.rockA,
    x: 420,
    y: 350,
    radius: 40,
    angle: 1,
    speed: 0,
    spin: 0,
  },
];

function cow(): Toy {
  const ufo = { x: 190, y: 220 };
  let rocks: Rock[] = [];
  let untilRock = 0.4;
  let score = 0;
  let shaking = 0;
  let scroll = 0;

  // without a pointer the ship dodges by itself
  function heading({ pointer, time }: Frame) {
    if (pointer.on) return { x: pointer.x, y: pointer.y };
    const near = rocks.find(
      (rock) =>
        rock.x > ufo.x - 40 &&
        rock.x < ufo.x + 300 &&
        Math.abs(rock.y - ufo.y) < rock.radius + 80,
    );
    if (!near) return { x: 190, y: 215 + Math.sin(time * 1.3) * 60 };
    return {
      x: 190,
      y:
        near.y > ufo.y
          ? near.y - near.radius - 100
          : near.y + near.radius + 100,
    };
  }

  const hitsShip = (rock: Rock) =>
    Math.hypot((rock.x - ufo.x) * 0.8, rock.y - ufo.y) <
    rock.radius + SHIP_HIT_RADIUS;

  // the rock bounces away and the count starts over
  function crash(rock: Rock): void {
    rock.crashed = true;
    shaking = CRASH_SECONDS;
    rock.speed = -260;
    rock.spin = 9;
    score = 0;
  }

  function moveRock(rock: Rock, dt: number): void {
    rock.x -= rock.speed * dt;
    rock.angle += rock.spin * dt;
    if (!rock.crashed && !shaking && hitsShip(rock)) crash(rock);
    if (!rock.dodged && !rock.crashed && rock.x < ufo.x - 90) {
      rock.dodged = true;
      score++;
    }
  }

  function steerUfo(target: { x: number; y: number }, dt: number): void {
    const ease = Math.min(1, dt * SHIP_PULL);
    ufo.x += (Math.max(90, Math.min(WIDTH - 90, target.x)) - ufo.x) * ease;
    ufo.y += (Math.max(70, Math.min(HEIGHT - 80, target.y)) - ufo.y) * ease;
  }

  function throwRocks(dt: number, still: boolean): void {
    if ((untilRock -= dt) < 0) {
      untilRock = random(0.75, 1.3);
      rocks.push(newRock());
    }
    // with motion turned off there is still something to look at
    if (still && !rocks.length) rocks.push(...parked());
  }

  function drawUfo(
    ctx: CanvasRenderingContext2D,
    climb: number,
    time: number,
  ): void {
    if (!ready(toyImages.ufo)) return;
    ctx.save();
    ctx.translate(
      ufo.x + (shaking ? Math.sin(time * 70) * 7 * shaking : 0),
      ufo.y,
    );
    ctx.rotate(Math.max(-0.3, Math.min(0.3, climb * 0.03)));
    ctx.globalAlpha = shaking && time % 0.16 < 0.08 ? 0.5 : 1;
    ctx.drawImage(toyImages.ufo, -90, -54, 180, 107);
    ctx.restore();
  }

  function drawScore(ctx: CanvasRenderingContext2D, playing: boolean): void {
    drawLabel(ctx, `ROCKS ${pad(score)}`, { x: 28, y: 28 });
    if (playing) return;
    drawLabel(ctx, 'FLY THE COW', {
      x: WIDTH / 2,
      y: HEIGHT - 52,
      align: 'center',
    });
  }

  return {
    step(ctx, frame) {
      const { dt, pointer, time } = frame;
      scroll += dt * 90;
      drawLand(ctx, scroll);

      const target = heading(frame);
      const before = ufo.y;
      steerUfo(target, dt);
      throwRocks(dt, pointer.still);
      shaking = Math.max(0, shaking - dt);
      for (const rock of rocks) moveRock(rock, dt);

      for (const rock of rocks) drawRock(ctx, rock);
      rocks = rocks.filter((rock) => rock.x > -90 && rock.x < WIDTH + 160);
      drawUfo(ctx, ufo.y - before, time);
      drawScore(ctx, pointer.on);
    },
    click: () => true,
  };
}

export default cow;
