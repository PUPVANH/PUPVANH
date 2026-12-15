// Zet de aangeleverde (grote) PNG's om naar webformaat in public/vlaggenreis/assets/.
// Gebruik:  node vlaggenreis/scripts/build-assets.mjs "/pad/naar/map met originelen"
//
// - transparante randen worden weggeknipt (trim)
// - alles met alpha wordt WebP, de bureau-achtergrond JPG + WebP
// - sharp komt mee met Astro, dus er is geen extra installatie nodig
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(createRequire(import.meta.url).resolve('astro/package.json'));
const sharp = require('sharp');

const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) {
  console.error('Geef de map met de originele afbeeldingen mee als argument.');
  process.exit(1);
}
const OUT = path.resolve('public/vlaggenreis/assets');

// bronbestand → [doel, maximale langste zijde]
const MAP = {
  'Rustieke verweerde houten tafelplanken.png': ['bg-desk', 1920],
  'Vintage Open Reisdagboek met Stempels.png': ['passport-open', 1500],
  'Ontdekkingsreiziger.png': ['explorer/idle', 700],
  'Antieke Wereldkaart met Kompasroos.png': ['props/wereldkaart', 900],
  'Decoratie - Antieke koperen kompas met patina.png': ['props/kompas', 520],
  'Decoratie - buitenlandse munten.png': ['props/munten', 520],
  'decoratie - houten vliegtuigstempel.png': ['props/stempel', 420],
  'decoratie - Trump-Boeddha op lotusbasis.png': ['props/beeldje', 460],
  'decoratie -kantoorminiatuur.png': ['props/miniatuur', 560],
  'decoratie -Vintage rangefindercamera met leren riem.png': ['props/camera', 560],
  'Verweerde Polaroid van een fjordlandschap.png': ['props/polaroid-fjord', 480],
  'Verweerde Sydney-reis Polaroid.png': ['props/polaroid-sydney', 480],
  'Vintage Armeense klooster met bergzicht.png': ['props/polaroid-armenie', 480],
  'Vintage Kiribati-strand in Polaroidstijl.png': ['props/polaroid-kiribati', 480],
  'Vintage Namibische Woestijn Polaroid.png': ['props/polaroid-namibie', 480],
  'Vintage Polaroid van tropische lagune.png': ['props/polaroid-lagune', 480],
  'Vintage reispostkaart met Fuji en pagode.png': ['props/postkaart-fuji', 480],
};

for (const [file, [name, max]] of Object.entries(MAP)) {
  const src = path.join(SRC, file);
  if (!fs.existsSync(src)) { console.warn('ontbreekt, overgeslagen:', file); continue; }
  const dest = path.join(OUT, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const meta = await sharp(src).metadata();
  let img = sharp(src);
  if (meta.hasAlpha) img = sharp(await img.trim({ threshold: 1 }).toBuffer());
  img = img.resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true });

  if (name === 'bg-desk') {
    await img.clone().jpeg({ quality: 74, mozjpeg: true }).toFile(dest + '.jpg');
    await img.clone().webp({ quality: 70 }).toFile(dest + '.webp');
  } else {
    await img.webp({ quality: 82, alphaQuality: 90 }).toFile(dest + '.webp');
  }
  const m = await sharp(dest + (name === 'bg-desk' ? '.jpg' : '.webp')).metadata();
  console.log(name.padEnd(26), `${m.width}x${m.height}`);
}

// Open Graph-afbeelding: het lege paspoort op het bureau
{
  const desk = await sharp(path.join(OUT, 'bg-desk.jpg')).resize(1200, 630, { fit: 'cover' }).toBuffer();
  const pass = await sharp(path.join(OUT, 'passport-open.webp')).resize({ width: 900 }).png().toBuffer();
  const pm = await sharp(pass).metadata();
  await sharp(desk)
    .composite([{ input: pass, left: Math.round((1200 - pm.width) / 2), top: Math.round((630 - pm.height) / 2) }])
    .jpeg({ quality: 80 }).toFile(path.join(OUT, 'og.jpg'));
  console.log('og.jpg                     1200x630');
}
