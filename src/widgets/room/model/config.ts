import { getGames } from '@entities/game';
import type { Game } from '@entities/game';
import { getSocial } from '@entities/social';

interface Skin {
  // repaints the green drawing
  f: string;
  // accent used by the rest of the room
  a: string;
}

const { links, contactEmail } = getSocial();
const GAMES = getGames();
// the channel is -1 with no disc in
const gameAt = (i: number): Game | undefined => GAMES[i];
const SOCIAL = links.map((link) => ({
  ...link,
  link: link.link ?? `mailto:${contactEmail}`,
}));

const green: Skin = {
  f: 'hue-rotate(0deg) saturate(1) brightness(1)',
  a: '#7ddc5a',
};
const SKINS: Record<string, Skin> = {
  green,
  fnaf: {
    f: 'hue-rotate(-70deg) saturate(0.95) brightness(0.66)',
    a: '#ff8a3c',
  },
  cow: { f: 'hue-rotate(-55deg) saturate(1.9) brightness(1.18)', a: '#ffb43c' },
  dark: { f: 'hue-rotate(0deg) saturate(0.12) brightness(0.48)', a: '#ff5a4a' },
  facebook: {
    f: 'hue-rotate(125deg) saturate(1.5) brightness(0.95)',
    a: '#5aa6ff',
  },
  youtube: {
    f: 'hue-rotate(-88deg) saturate(2.1) brightness(0.82)',
    a: '#ff6a4d',
  },
  gamejolt: {
    f: 'hue-rotate(8deg) saturate(1.7) brightness(1.08)',
    a: '#6cf03c',
  },
  mail: {
    f: 'hue-rotate(-40deg) saturate(2.1) brightness(1.28)',
    a: '#ecdf3c',
  },
  gold: { f: 'hue-rotate(-52deg) saturate(2.6) brightness(1.3)', a: '#ffd04a' },
};

export { GAMES, gameAt, SOCIAL, SKINS, green };
