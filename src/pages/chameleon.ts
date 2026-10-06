import { redirectTo } from '@shared/api/redirect';

export const prerender = false;

export function GET(): Response {
  return redirectTo('https://gamejolt.com/games/chameleon/665590');
}
