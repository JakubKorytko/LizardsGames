const W = 640;
const H = 480;
const TAU = Math.PI * 2;

interface Pointer {
  on: boolean;
  x: number;
  y: number;
  still: boolean;
}

interface Frame {
  dt: number;
  t: number;
  p: Pointer;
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
  col?: string;
}

const pic = (name: string) =>
  Object.assign(new Image(), { src: `/room/${name}` });
const images = {
  fnaf: pic('games/fnaf-clicker.webp'),
  cow: pic('games/cows-revenge.webp'),
  dark: pic('games/chameleon.webp'),
  ufo: pic('cow/ufo.webp'),
  ra: pic('cow/rock-a.webp'),
  rb: pic('cow/rock-b.webp'),
  rc: pic('cow/rock-c.webp'),
  logo: pic('brand/logo.png'),
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
const pad = (n: number) => String(n).padStart(3, '0');

function osd(c: CanvasRenderingContext2D, text: string, style: Text): void {
  const { x, y, size = 18, align = 'left', col = '#fff' } = style;
  c.font = `${size}px Pixel, monospace`;
  c.textAlign = align;
  c.textBaseline = 'top';
  c.fillStyle = '#000a';
  c.fillText(text, x + 2, y + 2);
  c.fillStyle = col;
  c.fillText(text, x, y);
}

export { W, H, TAU, images, rnd, ready, pad, osd };
export type { Frame, Pointer, Toy };
