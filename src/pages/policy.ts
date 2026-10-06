import { htmlResponse } from '@shared/api/http';
import policy from '@shared/content/policy.html?raw';

export const prerender = true;

export function GET(): Response {
  return htmlResponse(policy, 'text/html; charset=utf-8');
}
