// afbeeldingen.mjs — maakt afbeeldingen licht genoeg voor het web.
// -----------------------------------------------------------------------------
// CONTROLEREN (welke bestanden zijn te zwaar?):
//   npm run fotos:check
//   → toont elk bestand in public/ en src/photos/ dat groter is dan 500 KB.
//
// OMZETTEN NAAR WEBP (veel kleiner, zelfde kwaliteit, transparantie blijft):
//   npm run fotos:webp -- public/pups/merch
//   npm run fotos:webp -- public/pups/merch 900      (max. breedte in pixels, standaard 1200)
//   → maakt naast elk .png/.jpg een .webp. Het origineel blijft staan.
//   Pas daarna de verwijzing in je JSON aan (.png → .webp) en wis het origineel
//   als alles goed oogt.
// -----------------------------------------------------------------------------
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const GRENS_KB = 500;
const [, , actie, map = 'public', breedteArg] = process.argv;
const maxBreedte = parseInt(breedteArg || '1200', 10);
const isBeeld = (f) => /\.(png|jpe?g)$/i.test(f);

async function* bestanden(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* bestanden(p);
    else yield p;
  }
}

if (actie === 'check') {
  let n = 0;
  for (const dir of ['public', 'src/photos']) {
    for await (const f of bestanden(dir)) {
      const kb = (await stat(f)).size / 1024;
      if (kb > GRENS_KB && /\.(png|jpe?g|webp|gif|svg)$/i.test(f)) {
        console.log(`${Math.round(kb).toString().padStart(6)} KB  ${f}`);
        n++;
      }
    }
  }
  console.log(n ? `\n${n} bestand(en) boven ${GRENS_KB} KB. Tip: npm run fotos:webp -- <map>` : `Alles onder ${GRENS_KB} KB.`);
} else if (actie === 'webp') {
  let voor = 0, na = 0;
  for await (const f of bestanden(map)) {
    if (!isBeeld(f)) continue;
    const uit = f.replace(/\.(png|jpe?g)$/i, '.webp');
    await sharp(f).resize({ width: maxBreedte, height: maxBreedte, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(uit);
    const a = (await stat(f)).size, b = (await stat(uit)).size;
    voor += a; na += b;
    console.log(`${path.basename(f)}  ${Math.round(a / 1024)} KB → ${Math.round(b / 1024)} KB`);
  }
  console.log(`\nTotaal: ${(voor / 1048576).toFixed(1)} MB → ${(na / 1048576).toFixed(1)} MB`);
} else {
  console.log('Gebruik: npm run fotos:check   of   npm run fotos:webp -- <map> [maxBreedte]');
}
