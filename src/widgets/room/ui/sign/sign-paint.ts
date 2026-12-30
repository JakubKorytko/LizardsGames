// Paints the letters of the hanging sign onto its canvas.
import { $, root } from '@widgets/room/lib/dom';

interface Letter {
  // height of the jump, as a share of the sign height
  lift: number;
  speed: number;
  litUntil: number;
  color: number[];
  glow: number;
  // seconds before the letter takes a new color
  delay: number;
  keepLit?: boolean;
}

// where each letter starts and ends, measured in the brand drawing
const LETTER_BOUNDS: [number, number][] = [
  [4, 258],
  [288, 340],
  [347, 378],
  [385, 445],
  [452, 506],
  [513, 567],
  [574, 628],
  [635, 688],
  [695, 762],
  [769, 824],
  [831, 925],
  [932, 987],
  [994, 1048],
];

const BRAND_WIDTH = 1056;
const BRAND_HEIGHT = 299;
// space around a letter, so its edges are not cut off
const LETTER_PADDING = 2;

const sign = $('#letters');
const pen = document.createElement('canvas');
const ink = pen.getContext('2d')!;
const tint = document.createElement('canvas').getContext('2d')!;
sign.append(pen);

const glyphs = new Image();
glyphs.src = getComputedStyle(root)
  .getPropertyValue('--brand')
  .match(/data:[^"')]+/)![0];
// the eye and pad buttons keep their own colors, which the tinted mask cannot carry
const face = new Image();
face.src = '/room/brand/logo-face.png';

// size the letters are painted at, in canvas pixels
const paintSize = { width: 0, height: 0 };

const rounded = (color: number[]) => color.map(Math.round).join(',');
const isPaintReady = () => glyphs.complete && face.complete;

function sizeSign(): void {
  const sharp = sign.offsetWidth * 2 * Math.min(2, devicePixelRatio);
  paintSize.width = Math.min(1500, Math.round(sharp));
  paintSize.height = Math.round(
    (paintSize.width * sign.offsetHeight) / sign.offsetWidth,
  );
  // larger than the sign, so letters have room to jump and glow
  pen.width = paintSize.width * 1.2;
  pen.height = paintSize.height * 1.8;
}

// cuts one letter out of a brand picture
const pieceOf = (i: number) => {
  const [start, end] = LETTER_BOUNDS[i]!;
  const x = start - LETTER_PADDING;
  return [x, 0, end - start + 2 * LETTER_PADDING, BRAND_HEIGHT] as const;
};

// where the letter lands on the canvas
function placeOf(letter: Letter, i: number) {
  const [sourceX, , sourceWidth] = pieceOf(i);
  const scale = (paintSize.width * 0.86) / BRAND_WIDTH;
  return [
    paintSize.width * 0.17 + sourceX * scale,
    paintSize.height * (0.5 - letter.lift),
    Math.ceil(sourceWidth * scale),
    Math.ceil(paintSize.height * 0.8),
  ] as const;
}

type Place = ReturnType<typeof placeOf>;

// paints the shape of the letter in its current color on the spare canvas
function tintGlyph(letter: Letter, i: number, place: Place) {
  const [, , width, height] = place;
  tint.canvas.width = width;
  tint.canvas.height = height;
  tint.drawImage(glyphs, ...pieceOf(i), ...([0, 0, width, height] as const));
  tint.globalCompositeOperation = 'source-in';
  tint.fillStyle = `rgb(${rounded(letter.color)})`;
  tint.fillRect(0, 0, width, height);
}

function drawLetter(letter: Letter, i: number, accent: number[]): void {
  const place = placeOf(letter, i);
  const [x, y] = place;
  tintGlyph(letter, i, place);

  ink.shadowColor = `rgba(${accent.join(',')},${letter.glow})`;
  ink.shadowBlur = letter.glow > 0.02 ? paintSize.height * 0.13 : 0;
  ink.drawImage(tint.canvas, x, y);

  // only the first piece is the lizard head with the colored buttons
  if (i || !face.naturalWidth) return;
  ink.shadowBlur = 0;
  ink.drawImage(face, ...pieceOf(i), ...place);
}

function drawSign(letters: Letter[], accent: number[]): void {
  if (!paintSize.width) sizeSign();
  ink.clearRect(0, 0, pen.width, pen.height);
  letters.forEach((letter, i) => drawLetter(letter, i, accent));
}

export {
  BRAND_WIDTH,
  LETTER_BOUNDS,
  drawSign,
  isPaintReady,
  rounded,
  sizeSign,
};

export type { Letter };
