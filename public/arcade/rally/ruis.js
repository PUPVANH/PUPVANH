// ============================================================
//  PROCEDURELE RUIS: maakt het landschap
//  Hier mag je zelf aan de knoppen draaien.
//    hoogte    hoe hoog de heuvels worden, in meter
//    schaal    hoe breed een heuvel is, in meter (groter = rustiger)
//    lagen     hoeveel keer er fijnere ruis bovenop komt (meer = grilliger)
//    ruwheid   hoe zwaar die fijne lagen meetellen (0 tot 1)
//    kam       0 = ronde heuvels, 1 = scherpe bergkammen
//    vrij      hoeveel meter naast de weg het vlak blijft
// ============================================================

const LANDSCHAP = {};                                        // de waarden staan in thema.js, per proef
const zaad = 7;                                              // het nummer van het landschap: zelfde nummer, zelfde map

// Elk punt op een onzichtbaar rooster krijgt een vast willekeurig getal. Ertussen vloeit de ruis zacht over.
function maakRuis(zaad) {
  const punt = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(zaad, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const ruis = (x, y) => {                                   // één laag, van -1 tot 1
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10);
    const a = punt(i, j), b = punt(i + 1, j), c = punt(i, j + 1), d = punt(i + 1, j + 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  };
  const lagen = (x, y, n, ruw, kam) => {                     // meerdere lagen op elkaar: grof, fijner, nog fijner
    let som = 0, sterkte = 1, totaal = 0;
    for (let k = 0; k < n; k++) { const r = ruis(x + k * 37.7, y - k * 51.3); som += sterkte * (r * (1 - kam) + (1 - 2 * Math.abs(r)) * kam); totaal += sterkte; sterkte *= ruw; [x, y] = [x * 1.62 + y * 1.18, y * 1.62 - x * 1.18]; }
    return som / totaal;
  };
  return { ruis, lagen };
}
