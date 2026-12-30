const WIDTH = 640;
const HEIGHT = 480;
const TAU = Math.PI * 2;

interface Pointer {
  on: boolean;
  x: number;
  y: number;
  still: boolean;
}

interface Frame {
  dt: number;
  time: number;
  pointer: Pointer;
}

interface Toy {
  step: (c: CanvasRenderingContext2D, frame: Frame) => void;
  // true when the click did something worth a sound
  click: (x: number, y: number) => boolean;
  key?: () => boolean;
}

interface Text {
  x: number;
  y: number;
  size?: number;
  align?: CanvasTextAlign;
  color?: string;
}

const picture = (name: string) =>
  Object.assign(new Image(), { src: `/room/${name}` });

const toyImages = {
  fnaf: picture('games/fnaf-clicker.webp'),
  cow: picture('games/cows-revenge.webp'),
  dark: picture('games/chameleon.webp'),
  ufo: picture('cow/ufo.webp'),
  rockA: picture('cow/rock-a.webp'),
  rockB: picture('cow/rock-b.webp'),
  rockC: picture('cow/rock-c.webp'),
  logo: picture('brand/logo.png'),
};

const random = (a: number, b: number) => a + Math.random() * (b - a);
const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
const pad = (n: number) => String(n).padStart(3, '0');

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: Text,
): void {
  const { x, y, size = 18, align = 'left', color = '#fff' } = style;
  ctx.font = `${size}px Pixel, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#000a';
  ctx.fillText(text, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export { WIDTH, HEIGHT, TAU, toyImages, random, ready, pad, drawLabel };

export type { Frame, Pointer, Toy };
