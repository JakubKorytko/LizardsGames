import { $ } from '@widgets/room/lib/dom';

interface Point {
  x: number;
  y: number;
}

const line = $<SVGPathElement>('#tg-line');
const tip = $<SVGCircleElement>('#tg-tip');

// scale is the size of the chameleon against its drawing
function thickenTongue(scale: number): void {
  const width = Math.max(5, 15 * scale);
  line.setAttribute('stroke-width', String(width));
  tip.setAttribute('r', String(width * 0.95));
}

// reach goes from 0 at the mouth to 1 at the target, the returned point is where the tip is
function stretchTongue(
  mouth: Point,
  target: Point,
  { reach, scale }: { reach: number; scale: number },
): Point {
  const x = mouth.x + (target.x - mouth.x) * reach;
  const y = mouth.y + (target.y - mouth.y) * reach;

  // the middle of the tongue hangs a little while it moves
  const sag = Math.sin(reach * 3) * 16 * scale;
  const middleX = (mouth.x + x) / 2;
  const middleY = (mouth.y + y) / 2 + sag;

  line.setAttribute(
    'd',
    `M${mouth.x},${mouth.y} Q${middleX},${middleY} ${x},${y}`,
  );
  tip.setAttribute('cx', String(x));
  tip.setAttribute('cy', String(y));
  return { x, y };
}

function hideTongue(): void {
  line.setAttribute('d', '');
  tip.setAttribute('r', '0');
}

export { thickenTongue, stretchTongue, hideTongue };
