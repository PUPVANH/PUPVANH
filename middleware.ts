// Vercel Edge Middleware — werkt op platform-niveau, los van Astro.
// Dit bestand hoort in de ROOT van de repo (naast package.json), NIET in src/.
//
// Doet twee dingen:
// 1. Subdomein → pagina: fcariba.pupvanh.com toont de inhoud van /ariba,
//    zonder dat het adres in de browser verandert.
// 2. Eén officieel adres per site: wie www.pupvanh.com/ariba opent, wordt
//    (301, permanent) doorgestuurd naar fcariba.pupvanh.com. Zo ziet Google
//    geen dubbele pagina's.
//
// Nieuw subdomein? Voeg het hieronder toe ÉN in src/config/site.json,
// en koppel het domein in Vercel (Settings → Domains).

import { next, rewrite } from '@vercel/edge';

// subdomein-prefix → pad in de site
const SUBDOMAIN_MAP: Record<string, string> = {
  fcariba: '/ariba',
  flags: '/flags',
  pups: '/pups',
  goudentijd: '/goudentijd',
  // Tijdelijk (Wrapped 2026), los HTML-bestand in public/officeleague/. Bewust NIET in site.json:
  // die pagina mag niet in de sitemap. Weghalen = deze regel + die map verwijderen.
  officeleague: '/officeleague',
};

// Hoofddomeinen waarop de doorverwijzing geldt (niet op *.vercel.app, zodat previews blijven werken)
const HOOFDDOMEINEN = ['pupvanh.com', 'www.pupvanh.com'];

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const host = (request.headers.get('host') || '').toLowerCase();

  // 1. Subdomein → herschrijven naar het pad
  const sub = host.split('.')[0];
  const targetPath = SUBDOMAIN_MAP[sub];
  if (targetPath) {
    const rewrittenUrl = new URL(url);
    rewrittenUrl.pathname = targetPath + (url.pathname === '/' ? '' : url.pathname);
    return rewrite(rewrittenUrl);
  }

  // 2. www.pupvanh.com/ariba (of /ariba/) → https://fcariba.pupvanh.com/
  if (HOOFDDOMEINEN.includes(host)) {
    const pad = url.pathname.replace(/\/$/, '');
    const subdomein = Object.keys(SUBDOMAIN_MAP).find((k) => SUBDOMAIN_MAP[k] === pad);
    if (subdomein) {
      return Response.redirect(`https://${subdomein}.pupvanh.com/${url.search}`, 301);
    }
  }

  // Al de rest: normale afhandeling
  return next();
}

export const config = {
  // Draait op elk verzoek, behalve statische bestanden (afbeeldingen, CSS, JS, xml, txt …)
  matcher: [
    '/((?!_astro|favicon|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js|json|ico|xml|txt|woff|woff2)).*)',
  ],
};
