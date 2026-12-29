import { getGames } from '@entities/game';
import { getSocial } from '@entities/social';

const { links, contactEmail } = getSocial();

window.GAMES = getGames();
window.SOCIAL = links.map((link) => ({ ...link, link: link.link ?? `mailto:${contactEmail}` }));
// c: tail to head, s: stripes, a: accent used by the rest of the room.
window.SKINS = {
  green: { c: ['#14702d', '#23963b', '#3fb84a', '#74d655'], s: '#d3f58a', a: '#7ddc5a' },
  fnaf: { c: ['#3d170a', '#6e2d11', '#a04a1c', '#d0722f'], s: '#1d0a04', a: '#ff8a3c' },
  cow: { c: ['#3fae62', '#8fae43', '#dc932a', '#f2b843'], s: '#62e385', a: '#ffb43c' },
  dark: { c: ['#0f0d0e', '#231e20', '#3d3639', '#665c60'], s: '#e02420', a: '#ff5a4a' },
  facebook: { c: ['#063a96', '#0b52c4', '#1a6be0', '#3f8df5'], s: '#a8dcf0', a: '#5aa6ff' },
  youtube: { c: ['#8a1406', '#b8220a', '#d93513', '#f0562f'], s: '#ffb0b8', a: '#ff6a4d' },
  gamejolt: { c: ['#0f8a08', '#1cb00f', '#35d41c', '#7bee4a'], s: '#f0e2a0', a: '#6cf03c' },
  mail: { c: ['#8a7f06', '#b3a60c', '#d2c51a', '#ebe04a'], s: '#fffbe0', a: '#ecdf3c' },
  gold: { c: ['#7a4a00', '#c98a12', '#ffd04a', '#fff0a8'], s: '#ffffff', a: '#ffd04a' },
};
