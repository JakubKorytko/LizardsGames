import { getGames } from '@entities/game';
import type { Game } from '@entities/game';

interface Skin {
  // repaints the green drawing
  filter: string;
  // accent used by the rest of the room
  accent: string;
}

const GAMES = getGames();
// the channel is -1 with no disc in
const gameAt = (i: number): Game | undefined => GAMES[i];

const green: Skin = {
  filter: 'hue-rotate(0deg) saturate(1) brightness(1)',
  accent: '#7ddc5a',
};

const SKINS: Record<string, Skin> = {
  green,
  fnaf: {
    filter: 'hue-rotate(-70deg) saturate(0.95) brightness(0.66)',
    accent: '#ff8a3c',
  },
  cow: {
    filter: 'hue-rotate(-55deg) saturate(1.9) brightness(1.18)',
    accent: '#ffb43c',
  },
  dark: {
    filter: 'hue-rotate(0deg) saturate(0.12) brightness(0.48)',
    accent: '#ff5a4a',
  },
  facebook: {
    filter: 'hue-rotate(125deg) saturate(1.5) brightness(0.95)',
    accent: '#5aa6ff',
  },
  youtube: {
    filter: 'hue-rotate(-88deg) saturate(2.1) brightness(0.82)',
    accent: '#ff6a4d',
  },
  gamejolt: {
    filter: 'hue-rotate(8deg) saturate(1.7) brightness(1.08)',
    accent: '#6cf03c',
  },
  mail: {
    filter: 'hue-rotate(-40deg) saturate(2.1) brightness(1.28)',
    accent: '#ecdf3c',
  },
  gold: {
    filter: 'hue-rotate(-52deg) saturate(2.6) brightness(1.3)',
    accent: '#ffd04a',
  },
};

export { GAMES, gameAt, SKINS, green };
