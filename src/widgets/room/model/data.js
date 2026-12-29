import { getGames } from '@entities/game';
import { getSocial } from '@entities/social';

const { links, contactEmail } = getSocial();

window.GAMES = getGames();
window.SOCIAL = links.map((link) => ({ ...link, link: link.link ?? `mailto:${contactEmail}` }));
// f: repaints the green drawing, a: accent used by the rest of the room.
window.SKINS = {
  green: { f: 'hue-rotate(0deg) saturate(1) brightness(1)', a: '#7ddc5a' },
  fnaf: { f: 'hue-rotate(-70deg) saturate(0.95) brightness(0.66)', a: '#ff8a3c' },
  cow: { f: 'hue-rotate(-55deg) saturate(1.9) brightness(1.18)', a: '#ffb43c' },
  dark: { f: 'hue-rotate(0deg) saturate(0.12) brightness(0.48)', a: '#ff5a4a' },
  facebook: { f: 'hue-rotate(125deg) saturate(1.5) brightness(0.95)', a: '#5aa6ff' },
  youtube: { f: 'hue-rotate(-88deg) saturate(2.1) brightness(0.82)', a: '#ff6a4d' },
  gamejolt: { f: 'hue-rotate(8deg) saturate(1.7) brightness(1.08)', a: '#6cf03c' },
  mail: { f: 'hue-rotate(-40deg) saturate(2.1) brightness(1.28)', a: '#ecdf3c' },
  gold: { f: 'hue-rotate(-52deg) saturate(2.6) brightness(1.3)', a: '#ffd04a' },
};
