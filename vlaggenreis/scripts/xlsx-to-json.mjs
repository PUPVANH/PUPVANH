// Zet vlaggenreis/landen-info.xlsx (tabblad "Landen") om naar
// public/vlaggenreis/data/landen-info.json, een object op landcode (kleine letters).
//
// Gebruik:  node vlaggenreis/scripts/xlsx-to-json.mjs [pad/naar.xlsx]
//
// Geen externe bibliotheken: een .xlsx is een zip met XML, dat lezen we zelf.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const SRC = process.argv[2] || 'vlaggenreis/landen-info.xlsx';
const OUT = 'public/vlaggenreis/data/landen-info.json';

// ---------- zip lezen (central directory) ----------
function unzip(buf) {
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('Geen geldig xlsx/zip-bestand');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    const lstart = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(lstart, lstart + csize);
    files[name] = method === 8 ? zlib.inflateRawSync(data) : data;
    p += 46 + nlen + xlen + clen;
  }
  return files;
}

const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

const files = unzip(fs.readFileSync(SRC));
const xml = (n) => files[n] ? files[n].toString('utf8') : '';

// gedeelde strings (als Excel ze gebruikt)
const shared = [...xml('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)]
  .map((m) => decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')));

// tabblad "Landen" zoeken via workbook + relaties
const wb = xml('xl/workbook.xml');
const rels = xml('xl/_rels/workbook.xml.rels');
const sheet = wb.match(/<sheet\b[^>]*name="Landen"[^>]*>/);
if (!sheet) throw new Error('Tabblad "Landen" niet gevonden');
const rid = sheet[0].match(/r:id="([^"]+)"/)[1];
const target = rels.match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`))?.[1]
  || rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`))[1];
const sheetXml = xml('xl/' + target.replace(/^\/?xl\//, ''));

const col = (ref) => ref.replace(/\d+/g, '');
const rows = [...sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)].map((r) => {
  const cells = {};
  for (const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const attrs = c[1], body = c[2] || '';
    const ref = attrs.match(/r="([A-Z]+\d+)"/)[1];
    const type = (attrs.match(/t="([^"]+)"/) || [])[1];
    let v;
    if (type === 'inlineStr') v = decode([...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(''));
    else if (type === 's') v = shared[+body.match(/<v>([\s\S]*?)<\/v>/)[1]];
    else { const m = body.match(/<v>([\s\S]*?)<\/v>/); v = m ? decode(m[1]) : ''; if (type !== 'str' && v !== '' && !isNaN(+v)) v = +v; }
    cells[col(ref)] = typeof v === 'string' ? v.trim() : v;
  }
  return cells;
});

// kolommen op naam van de kopregel
const header = rows.shift();
const byName = Object.fromEntries(Object.entries(header).map(([k, v]) => [String(v).toLowerCase(), k]));
const pick = (row, ...names) => {
  for (const n of names) { const k = byName[n.toLowerCase()]; if (k !== undefined && row[k] !== undefined && row[k] !== '') return row[k]; }
  return undefined;
};
const num = (v) => {
  if (v === undefined) return undefined;
  if (typeof v === 'number') return v;
  const n = Number(String(v).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
};

const out = {};
for (const r of rows) {
  const code = String(pick(r, 'Code') || '').toLowerCase();
  if (!code) continue;
  const entry = {
    hoofdstad: pick(r, 'Hoofdstad'),
    inwoners: num(pick(r, 'Inwoners (± afgerond)', 'Inwoners')),
    berg: pick(r, 'Hoogste berg / punt', 'Hoogste berg'),
    bergHoogte: num(pick(r, 'Hoogte (m)', 'Hoogte')),
    rivier: pick(r, 'Langste rivier'),
    munt: pick(r, 'Munteenheid'),
    talen: pick(r, 'Talen'),
    gerecht: pick(r, 'Bekendste gerecht'),
  };
  for (const k of Object.keys(entry)) if (entry[k] === undefined) delete entry[k];
  out[code] = entry;
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} landen geschreven naar ${OUT}`);
