import redirectTo from '@shared/api/redirect';
import { FNAF_SCORES } from '@shared/config/links';

export const prerender = false;

export function GET(): Response {
  return redirectTo(FNAF_SCORES);
}
