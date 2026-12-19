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
//
// VERKLEINEN (JPG blijft JPG, zelfde bestandsnaam — ideaal voor /jpg):
//   npm run fotos:verklein                         (standaard: src/photos, 1400 px)
//   npm run fotos:verklein -- src/photos 1600      (andere map of breedte)
//   → enkel bestanden boven 500 KB worden aangepast, en ze worden OVERSCHREVEN.
//     Hou dus zelf een kopie van je originelen bij. De foto wordt rechtgezet
//     (staand/liggend) en verborgen gegevens zoals GPS-locatie gaan eruit.
// -----------------------------------------------------------------------------
import sharp from 'sharp';
import { readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const GRENS_KB = 500;
const [, , actie, mapArg, breedteArg] = process.argv;
const map = mapArg || (actie === 'verklein' ? 'src/photos' : 'public');
const maxBreedte = parseInt(breedteArg || (actie === 'verklein' ? '1400' : '1200'), 10);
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
} else if (actie === 'verklein') {
  let voor = 0, na = 0, n = 0;
  for await (const f of bestanden(map)) {
    if (!/\.jpe?g$/i.test(f)) continue;
    const a = (await stat(f)).size;
    if (a / 1024 <= GRENS_KB) continue;
    const buf = await sharp(f).rotate()
      .resize({ width: maxBreedte, height: maxBreedte, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    await writeFile(f, buf);
    voor += a; na += buf.length; n++;
    console.log(`${path.basename(f)}  ${Math.round(a / 1024)} KB → ${Math.round(buf.length / 1024)} KB`);
  }
  console.log(n ? `\n${n} foto('s) verkleind: ${(voor / 1048576).toFixed(1)} MB → ${(na / 1048576).toFixed(1)} MB` : `Niets te doen: alles onder ${GRENS_KB} KB.`);
} else {
  console.log('Gebruik: npm run fotos:check  ·  npm run fotos:webp -- <map> [maxBreedte]  ·  npm run fotos:verklein -- [map] [maxBreedte]');
}
