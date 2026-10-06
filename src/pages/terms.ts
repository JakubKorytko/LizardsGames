import { htmlResponse } from '@shared/api/http';
import terms from '@shared/content/terms.html?raw';

export const prerender = true;

export function GET(): Response {
  return htmlResponse(terms, 'text/html; charset=utf-8');
}
