// nz.ts — hulpcode voor nz.pupvanh.com (Someday Aotearoa)
// Op het echte adres staat de site op "/" en een onderwerp op "/walking".
// In een preview of lokaal is er geen subdomein: daar staat alles onder "/nz".
import fotosData from '../data/nz/fotos.json';
import plekkenData from '../data/nz/plekken.json';
import regiosData from '../data/nz/regios.json';
import onderwerpenData from '../data/nz/onderwerpen.json';

const basis = process.env.VERCEL_ENV === 'production' ? '' : '/nz';

/** Link binnen de site, bv. nzLink('/walking') */
export const nzLink = (pad: string) => (basis + pad).replace(/(.)\/$/, '$1') || '/';

export interface Foto {
  src: string; plaats: string; fotograaf: string; link: string; alt: string; breedte: number; hoogte: number;
}

const fotos = fotosData.fotos as Record<string, Omit<Foto, 'src'> & { bestand: string }>;

/** Foto opzoeken met zijn sleutel uit fotos.json */
export function foto(sleutel: string): Foto {
  const f = fotos[sleutel];
  if (!f) throw new Error(`nz: foto "${sleutel}" staat niet in src/data/nz/fotos.json`);
  return { ...f, src: `/nz/photos/${f.bestand}` };
}

export const regios = regiosData.regios;
export const onderwerpen = onderwerpenData.onderwerpen;
export const plekken = plekkenData.plekken as Array<{
  naam: string; regio: string; onderwerpen: string[]; tekst: string; x: number; y: number; foto?: string; marker?: string;
}>;

export const regioNaam = (id: string) => regios.find((r) => r.id === id)?.naam ?? id;
export const onderwerpTitel = (slug: string) => onderwerpen.find((o) => o.slug === slug)?.titel ?? slug;

/** Plekken van één onderwerp, van noord naar zuid */
export function plekkenVan(slug: string) {
  const volgorde = (id: string) => regios.findIndex((r) => r.id === id);
  return plekken.filter((p) => p.onderwerpen.includes(slug)).sort((a, b) => volgorde(a.regio) - volgorde(b.regio));
}

// Kleuren van het landschapspalet (zelfde als in src/styles/nz.css)
export const KLEUR = { clay: '#BF8054', forest: '#244C3D' };
