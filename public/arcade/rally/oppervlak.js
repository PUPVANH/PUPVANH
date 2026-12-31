// ============================================================
//  OPPERVLAK: normal maps en roughness maps
//  Voor elke ondergrond tekenen we drie beelden tegelijk:
//    kleur    hoe het eruitziet
//    hoogte   wit = hoog, zwart = laag. Daaruit rekenen we de normal map:
//             die zegt per puntje welke kant het oppervlak op kijkt,
//             zodat steentjes en barsten licht en schaduw vangen
//    ruw      wit = mat, donker = glad en blinkend (de roughness map)
//  Zelf proberen: pas de getallen in DETAIL aan.
// ============================================================

const DETAIL = {
  beton: 1.0,      // hoe diep voegen, barsten en korrel lijken (0 = vlak)
  grind: 1.5,      // hoe sterk de steentjes uitsteken
  velden: .9,      // gras en aarde
  rots: 1.6,       // steile bergwanden
  vocht: .55,      // vochtige plekken: 0 = overal droog, 1 = veel glans
};
let detailAan = true;
try { detailAan = localStorage.getItem("maptest-detail") !== "uit"; } catch (e) {}

// Hoogtebeeld -> normal map. Vergelijkt elk puntje met zijn buren: helling naar links, rechts, boven en onder.
function naarNormal(hoogte, sterkte) {
  const b = hoogte.width, h = hoogte.height, bron = hoogte.getContext("2d").getImageData(0, 0, b, h).data, doel = new ImageData(b, h), d = doel.data;
  const H = (x, y) => bron[(((y + h) % h) * b + (x + b) % b) * 4];
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const nx = (H(x - 1, y) - H(x + 1, y)) / 255 * sterkte, ny = (H(x, y + 1) - H(x, y - 1)) / 255 * sterkte, l = Math.hypot(nx, ny, 1), i = (y * b + x) * 4;
    d[i] = (nx / l * .5 + .5) * 255; d[i + 1] = (ny / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  const c = document.createElement("canvas"); c.width = b; c.height = h; c.getContext("2d").putImageData(doel, 0, 0); return c;
}
const gegevens = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t; };   // geen kleur, wel getallen

// Tekent kleur, hoogte en ruwheid samen. "teken" krijgt drie penselen: k, h en r.
function maakOppervlak(maat, sterkte, teken) {
  const [k, h, r] = [0, 1, 2].map(() => { const c = document.createElement("canvas"); c.width = c.height = maat; return c; });
  teken(k.getContext("2d"), h.getContext("2d", { willReadFrequently: true }), r.getContext("2d"), maat);
  aoSpleten(h, r);
  return { kleur: tex(k), normal: gegevens(naarNormal(h, sterkte)), ruw: gegevens(r) };
}
const grijs = v => { v = Math.round(klem(v, 0, 255)); return `rgb(${v},${v},${v})`; };
const spoorRuw = (r, m, x, br, v, a) => { const q = r.createLinearGradient((x - br) * m, 0, (x + br) * m, 0); q.addColorStop(0, `rgba(${v},${v},${v},0)`); q.addColorStop(.5, `rgba(${v},${v},${v},${a})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); r.fillStyle = q; r.fillRect((x - br) * m, 0, 2 * br * m, m); };

// Een steentje: in het kleurbeeld een vlekje, in het hoogtebeeld een bolletje. Aan de rand komt het langs de andere kant terug.
function steen(k, h, r, m, x, y, s, kleur, hoog, ruw) {
  const draai = kans() * 3.1, plat = .6 + kans() * .4;
  for (const dy of y < s * 2 ? [0, m] : y > m - s * 2 ? [0, -m] : [0]) {
    const vorm = (g, stijl) => { g.save(); g.translate(x, y + dy); g.rotate(draai); g.scale(1, plat); g.fillStyle = stijl; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.restore(); };
    const bol = h.createRadialGradient(-s * .1, -s * .1, 0, 0, 0, s); bol.addColorStop(0, `rgba(${hoog},${hoog},${hoog},1)`); bol.addColorStop(.65, `rgba(${hoog * .85 | 0},${hoog * .85 | 0},${hoog * .85 | 0},1)`); bol.addColorStop(1, `rgba(40,40,40,.9)`);
    vorm(h, bol); if (kleur) vorm(k, kleur); if (ruw) vorm(r, grijs(ruw));
  }
}

function oppervlakBeton() {
  return maakOppervlak(1024, 2.6 * DETAIL.beton, (k, h, r, m) => {
    k.fillStyle = "#a49d90"; k.fillRect(0, 0, m, m); h.fillStyle = grijs(165); h.fillRect(0, 0, m, m); r.fillStyle = grijs(222); r.fillRect(0, 0, m, m);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = kans(), a = .05 + kans() * .12; k.fillStyle = `rgba(${v < .5 ? "70,62,50" : "210,200,180"},${a})`; k.fillRect(j * m / 2, i * m / 2, m / 2, m / 2); h.fillStyle = `rgba(${v < .5 ? "0,0,0" : "255,255,255"},.05)`; h.fillRect(j * m / 2, i * m / 2, m / 2, m / 2); }
    // Korrel: kleine kiezels in het beton
    for (let i = 0; i < 30000; i++) { const x = kans() * m, y = kans() * m, s = .6 + kans() * 2, v = kans(); k.globalAlpha = .25 + kans() * .4; k.fillStyle = ["#7f786c", "#bdb6a7", "#8f877a", "#6a6358"][i % 4]; k.fillRect(x, y, s, s); h.globalAlpha = .55; h.fillStyle = grijs(v < .45 ? 120 : 200); h.fillRect(x, y, s, s); }
    k.globalAlpha = h.globalAlpha = 1;
    // Banden rijden twee sporen glad: donkerder én blinkender
    for (const x of [.30, .70]) { const q = k.createLinearGradient((x - .1) * m, 0, (x + .1) * m, 0); q.addColorStop(0, "rgba(52,46,40,0)"); q.addColorStop(.5, "rgba(52,46,40,.5)"); q.addColorStop(1, "rgba(52,46,40,0)"); k.fillStyle = q; k.fillRect((x - .1) * m, 0, .2 * m, m); spoorRuw(r, m, x, .12, 105, .9); spoorRuw(h, m, x, .1, 160, .5); }
    for (const x of [0, 1]) { const q = k.createLinearGradient((x - .09) * m, 0, (x + .09) * m, 0); q.addColorStop(0, "rgba(96,70,42,0)"); q.addColorStop(.5, "rgba(96,70,42,.6)"); q.addColorStop(1, "rgba(96,70,42,0)"); k.fillStyle = q; k.fillRect((x - .09) * m, 0, .18 * m, m); spoorRuw(r, m, x, .1, 255, 1); }
    // Voegen tussen de platen: diep en mat
    const voeg = (x, y, b, l) => { k.fillStyle = "#453e36"; k.fillRect(x, y, b, l); h.fillStyle = grijs(150); h.fillRect(x - 3, y - 3, b + 6, l + 6); h.fillStyle = grijs(15); h.fillRect(x, y, b, l); r.fillStyle = grijs(250); r.fillRect(x, y, b, l); };
    voeg(m / 2 - 3, 0, 6, m); for (const y of [.004, .5]) voeg(0, y * m, m, 7);
    // Barsten en opgelapte stukken met teer
    for (let i = 0; i < 9; i++) { let x = kans() * m, y = 40 + kans() * m * .7; const p = [[x, y]]; for (let j = 0; j < 10; j++) p.push([x += kans() * 60 - 30, y += kans() * 30]); for (const [g, kl, b] of [[k, "#5a5247", 2.2], [h, grijs(30), 3.4], [r, grijs(250), 3]]) { g.strokeStyle = kl; g.lineWidth = b; g.beginPath(); p.forEach(([a, c], j) => j ? g.lineTo(a, c) : g.moveTo(a, c)); g.stroke(); } }
    for (const [x, y, b, l] of [[.60, .14, .13, .10], [.16, .66, .16, .07]]) { k.fillStyle = "rgba(74,70,66,.42)"; k.fillRect(x * m, y * m, b * m, l * m); h.fillStyle = grijs(205); h.fillRect(x * m, y * m, b * m, l * m); r.fillStyle = grijs(120); r.fillRect(x * m, y * m, b * m, l * m); for (let i = 0; i < 1500; i++) { h.fillStyle = grijs(170 + kans() * 70); h.fillRect((x + kans() * b) * m, (y + kans() * l) * m, 2.2, 2.2); } }
  });
}

function oppervlakGrind() {
  return maakOppervlak(1024, 2.4 * DETAIL.grind, (k, h, r, m) => {
    k.fillStyle = "#a0825b"; k.fillRect(0, 0, m, m); h.fillStyle = grijs(60); h.fillRect(0, 0, m, m); r.fillStyle = grijs(250); r.fillRect(0, 0, m, m);
    // Zand tussen de stenen
    for (let i = 0; i < 26000; i++) { k.globalAlpha = .4; k.fillStyle = ["#8b6f4b", "#b8996d", "#7a5f40"][i % 3]; const x = kans() * m, y = kans() * m; k.fillRect(x, y, 2.4, 2.4); h.globalAlpha = .5; h.fillStyle = grijs(35 + kans() * 75); h.fillRect(x, y, 2.4, 2.4); } k.globalAlpha = h.globalAlpha = 1;
    // In de rijsporen liggen kleine, platgereden steentjes. Ernaast en in het midden grotere, losse.
    for (let i = 0; i < 15000; i++) { const x = kans(), spoor = Math.max(0, 1 - Math.min(Math.abs(x - .29), Math.abs(x - .71)) / .13), s = (1.3 + kans() ** 2.6 * 5.6) * (1 - .62 * spoor), hoog = (120 + kans() * 135) * (1 - .45 * spoor) | 0; steen(k, h, r, m, x * m, kans() * m, s, ["#7f6546", "#c6ab82", "#93775a", "#d8c39d", "#6a5338", "#a9a093"][i % 6], hoog, 205 + kans() * 45); }
    for (const x of [.29, .71]) { const q = k.createLinearGradient((x - .13) * m, 0, (x + .13) * m, 0); q.addColorStop(0, "rgba(92,68,42,0)"); q.addColorStop(.5, "rgba(92,68,42,.5)"); q.addColorStop(1, "rgba(92,68,42,0)"); k.fillStyle = q; k.fillRect((x - .13) * m, 0, .26 * m, m); spoorRuw(r, m, x, .13, 165, .7); }
    for (const x of [0, 1]) { const q = k.createLinearGradient((x - .07) * m, 0, (x + .07) * m, 0); q.addColorStop(0, "rgba(96,96,42,0)"); q.addColorStop(.5, "rgba(96,96,42,.55)"); q.addColorStop(1, "rgba(96,96,42,0)"); k.fillStyle = q; k.fillRect((x - .07) * m, 0, .14 * m, m); }
  });
}

// Ruis die aan de randen precies aansluit, voor gras, aarde en rots
function naadloos(maat, hoogteVan) {
  const c = document.createElement("canvas"); c.width = c.height = maat; const g = c.getContext("2d", { willReadFrequently: true }), d = g.createImageData(maat, maat), R = maakRuis(77);
  const rond = (u, v, n) => { const x = u * n, y = v * n, a = R.ruis(x, y), b = R.ruis(x - n, y), e = R.ruis(x, y - n), f = R.ruis(x - n, y - n); return (a * (1 - u) + b * u) * (1 - v) + (e * (1 - u) + f * u) * v; };
  for (let y = 0; y < maat; y++) for (let x = 0; x < maat; x++) { const v = klem(hoogteVan(x / maat, y / maat, rond) * 255, 0, 255), i = (y * maat + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}
const _opp = {};                                             // één keer maken, daarna hergebruiken
const maakOpp = naam => naam === "beton" ? oppervlakBeton() : naam === "grind" ? oppervlakGrind()
  : naam === "sneeuw" ? oppervlakSneeuwweg() : naam === "ijs" ? oppervlakIjs()
  : naam === "sneeuwdek" ? gegevens(naarNormal(naadloos(512, (u, v, r) => .5 + r(u, v, 4) * .30 + r(u, v, 11) * .16 + r(u, v, 34) * .07 + r(u, v, 120) * .07), 4.2))
  : naam === "gras" ? gegevens(naarNormal(naadloos(512, (u, v, r) => .5 + r(u, v, 9) * .22 + r(u, v, 31) * .26 + Math.abs(r(u, v, 90)) * .35), 3.2))
  : gegevens(naarNormal(naadloos(512, (u, v, r) => .75 - Math.abs(r(u, v, 5)) * .7 - Math.abs(r(u, v, 14)) * .35 + r(u, v, 60) * .10), 5));
// Het tekenen gebruikt een eigen reeks toevalsgetallen, zodat bomen en huizen bij elk mapnummer op hun plaats blijven
const oppervlak = naam => { if (!_opp[naam]) { const bewaar = _z; _z = 4242; _opp[naam] = maakOpp(naam); _z = bewaar; } return _opp[naam]; };
