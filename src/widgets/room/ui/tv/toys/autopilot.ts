// Flies the ship of the cow toy while nobody points at the screen.
import { HEIGHT } from './common';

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

interface Point {
  x: number;
  y: number;
}

const CRUISE_X = 190;

const isAhead = (rock: Rock, ufo: Point) =>
  rock.x > ufo.x - 40 &&
  rock.x < ufo.x + 300 &&
  Math.abs(rock.y - ufo.y) < rock.radius + 80;

// the height that clears the rock, on the far side when the near one is off the screen
function clearOf(rock: Rock, ufo: Point): number {
  const above = rock.y - rock.radius - 100;
  const below = rock.y + rock.radius + 100;
  if (rock.y > ufo.y) return above >= 70 ? above : below;
  return below <= HEIGHT - 80 ? below : above;
}

function autopilot() {
  let dodge: { rock: Rock; y: number } | null = null;

  return (ufo: Point, rocks: Rock[], time: number): Point => {
    // the choice holds until the rock is behind, so the ship does not twitch in front of it
    if (dodge && (dodge.rock.crashed || dodge.rock.x < ufo.x - 80)) {
      dodge = null;
    }
    if (!dodge) {
      const rock = rocks.find((other) => isAhead(other, ufo));
      if (rock) dodge = { rock, y: clearOf(rock, ufo) };
    }
    const cruise = 215 + Math.sin(time * 1.3) * 60;
    return { x: CRUISE_X, y: dodge ? dodge.y : cruise };
  };
}

export default autopilot;

export type { Rock };
