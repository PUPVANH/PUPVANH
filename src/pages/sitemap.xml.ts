// sitemap.xml — wordt automatisch gemaakt uit src/config/site.json.
// Nieuwe pagina? Voeg ze toe in site.json → paginas; ze komt hier vanzelf bij.
// Pagina tijdelijk offline? Zet "offline": true in site.json, dan laat de sitemap ze weg.
import site from '../config/site.json';

export function GET() {
  const paginas = Object.entries(site.paginas)
    .filter(([k, p]: [string, any]) => !k.startsWith('_') && !p.extern && !p.offline && p.url);

  const urls = paginas.map(([, p]: [string, any]) => `  <url>
    <loc>${p.url}</loc>
    <changefreq>${p.sitemap?.changefreq ?? 'monthly'}</changefreq>
    <priority>${(p.sitemap?.priority ?? 0.5).toFixed(1)}</priority>
  </url>`).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
