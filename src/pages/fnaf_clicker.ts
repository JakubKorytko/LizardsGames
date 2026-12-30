import { redirectToGame } from '@entities/game';

export const prerender = false;

export function GET(): Response {
  return redirectToGame('fnaf');
}
