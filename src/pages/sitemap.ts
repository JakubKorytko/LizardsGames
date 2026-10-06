import { htmlResponse } from '@shared/api/http';
import sitemap from '@shared/content/sitemap.xml?raw';

export const prerender = true;

export function GET(): Response {
  return htmlResponse(sitemap, 'application/xml; charset=utf-8');
}
