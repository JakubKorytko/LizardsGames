// Canvas moves that more than one toy draws with.
import { HEIGHT, TAU, WIDTH } from './common';

type ColorStop = [offset: number, color: string];

interface Halo {
  x: number;
  y: number;
  inner: number;
  outer: number;
}

function addStops(gradient: CanvasGradient, stops: ColorStop[]) {
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

const verticalGradient = (
  ctx: CanvasRenderingContext2D,
  top: string,
  bottom: string,
) =>
  addStops(ctx.createLinearGradient(0, 0, 0, HEIGHT), [
    [0, top],
    [1, bottom],
  ]);

const haloGradient = (
  ctx: CanvasRenderingContext2D,
  { x, y, inner, outer }: Halo,
  stops: ColorStop[],
) => addStops(ctx.createRadialGradient(x, y, inner, x, y, outer), stops);

function fillScreen(
  ctx: CanvasRenderingContext2D,
  fill: string | CanvasGradient,
): void {
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function fillCircle(
  ctx: CanvasRenderingContext2D,
  [x, y, radius]: [x: number, y: number, radius: number],
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

export { verticalGradient, haloGradient, fillScreen, fillCircle };
