import { redirectTo } from '@shared/api/redirect';

export const prerender = false;

export function GET(): Response {
  return redirectTo(
    'https://gamejolt.com/games/fnaf_clicker/659705/scores/668097/best',
  );
}
