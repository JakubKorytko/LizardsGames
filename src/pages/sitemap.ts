const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://lizards.games/</loc>
  </url>
</urlset>
`;

export const prerender = false;

export function GET(): Response {
  return new Response(SITEMAP, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
}
