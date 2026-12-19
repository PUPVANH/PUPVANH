// jpg.ts — leest ALLE foto's uit src/photos/ in. Gebruikt door /jpg én de homepage.
// -----------------------------------------------------------------------------
// Bestandsnaam-formaat:  JJJJ-MM_land_Stad_Bijschrift-met-streepjes_grootte.jpg
//   voorbeeld: 2024-06_ch_Siviez_Chapel-in-the-drizzle_tall.jpg
//   → datum 06.2024 · land ch · stad Siviez · titel "Chapel in the drizzle" · tall
// grootte = tall (staand, standaard) · wide (liggend) · sq (vierkant)
// Stad weglaten mag: 2026-09_ch_Alpine-chapel_tall.jpg
// Nieuwe foto = bestand in src/photos/ zetten. Meer hoeft niet.
// Een bestand met een foute naam wordt overgeslagen (en gemeld in de build-log).
// -----------------------------------------------------------------------------
import landenData from '../data/jpg/landen.json';

export interface Foto {
  src: string;      // definitief pad naar het beeld
  file: string;     // bestandsnaam
  slug: string;     // korte id voor links, bv. "chapel-in-the-drizzle"
  size: 'tall' | 'wide' | 'sq';
  place: string;    // landcode
  title: string;
  stad: string;
  loc: string;      // "Siviez, Switzerland"
  date: string;     // "06.2024"
  sortKey: string;  // "202406"
}

export const LANDEN: Record<string, { naam: string; vlag: string }> = landenData.landen;

// '?url' geeft het definitieve pad terug; de foto's gaan 1-op-1 mee online.
const modules = import.meta.glob('/src/photos/*.{jpg,jpeg,JPG,JPEG,png,PNG,webp,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function slugify(t: string) {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function lees(path: string, url: string): Foto | null {
  const file = path.split('/').pop()!;
  const parts = file.replace(/\.[^.]+$/, '').split('_');
  if (parts.length < 4) return null;
  // Zonder stad mag ook: JJJJ-MM_land_Bijschrift_grootte.jpg
  const zonderStad = parts.length === 4 && ['tall', 'wide', 'sq'].includes(parts[3].toLowerCase());
  const [datePart, land, stad, bijschrift, groottePart] = zonderStad
    ? [parts[0], parts[1], '', parts[2], parts[3]]
    : parts;

  const dm = /^(\d{4})-(\d{2})$/.exec(datePart);
  if (!dm) return null;
  const maand = parseInt(dm[2], 10);
  if (maand < 1 || maand > 12) return null;

  const place = (land || '').toLowerCase();
  const ruw = (bijschrift || '').replace(/-/g, ' ');
  const title = ruw.charAt(0).toUpperCase() + ruw.slice(1);
  const g = (groottePart || 'tall').toLowerCase();
  const size = (g === 'wide' || g === 'sq' ? g : 'tall') as Foto['size'];
  const landNaam = LANDEN[place]?.naam || place.toUpperCase();
  const stadNaam = stad ? stad.replace(/-/g, ' ') : '';

  return {
    src: url,
    file,
    slug: slugify(title),
    size,
    place,
    title,
    stad: stadNaam,
    loc: stadNaam ? `${stadNaam}, ${landNaam}` : landNaam,
    date: `${dm[2]}.${dm[1]}`,
    sortKey: dm[1] + dm[2],
  };
}

const alle = Object.entries(modules).map(([p, u]) => {
  const f = lees(p, u);
  if (!f) console.warn(`[fotos] overgeslagen (naam klopt niet): ${p}`);
  return f;
}).filter(Boolean) as Foto[];

// Nieuwste eerst; dubbele titels krijgen -2, -3 … zodat elke link uniek is
alle.sort((a, b) => b.sortKey.localeCompare(a.sortKey) || a.file.localeCompare(b.file));
const gezien: Record<string, number> = {};
for (const f of alle) {
  gezien[f.slug] = (gezien[f.slug] || 0) + 1;
  if (gezien[f.slug] > 1) f.slug = `${f.slug}-${gezien[f.slug]}`;
}

export const fotos = alle;

/** Zoek een foto op bestandsnaam (zoals in src/photos/). */
export function fotoOpNaam(file: string): Foto | undefined {
  return alle.find((f) => f.file === file);
}
