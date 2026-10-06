import { redirectTo } from '@shared/api/redirect';

export const prerender = false;

export function GET(): Response {
  return redirectTo('https://gamejolt.com/games/cows_revenge/638185');
}
