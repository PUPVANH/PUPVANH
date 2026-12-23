// Viltjestoren — gewone JavaScript, geen bouwstap.
// Instellingen, verdiepingen en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  tempo: 2.9,          // seconden voor één keer heen en weer (hoger = makkelijker)
  sneller: 0.03,       // zoveel seconden gaat eraf per gelegd stuk
  snelst: 1.25,        // sneller dan dit wordt het nooit
  glasNa: 5,           // na zoveel viltjes komt er een glas bier
  perfect: 0.13,       // hoe dicht bij het midden telt als perfect
  wiebel: 0.5          // hoe hard een scheve toren wiebelt
};
// Verdiepingen: vanaf welke hoogte (cm) je waar bent
const VERDIEPINGEN = [[0, "cafe"], [45, "zolder"], [90, "dak"], [150, "wolken"], [240, "ruimte"]];
const TEKST = {
  nl: {
    naam: "Viltjestoren", record: "Record: ", aan: "Geluid aan", uit: "Geluid uit",
    start: "Stapel zo hoog je kan", uitleg: "Klik om te laten vallen. Leg je scheef, dan gaat de toren wiebelen. Na vijf viltjes komt er een vol glas op.",
    begin: "Begin", laat: "Laat vallen", opnieuw: "Opnieuw", perfect: "Perfect!", glas: "Glas!", om: "Omgevallen!", naast: "Ernaast!",
    stuks: " stuks, waarvan ", perfecte: " perfect.", nieuw: " Nieuw record!",
    cafe: "Café", zolder: "Zolder", dak: "Boven de daken", wolken: "In de wolken", ruimte: "De ruimte"
  },
  en: {
    naam: "Beer mat tower", record: "Best: ", aan: "Sound on", uit: "Sound off",
    start: "Stack as high as you can", uitleg: "Click to drop. Stack it crooked and the tower starts to wobble. After five mats, a full glass goes on top.",
    begin: "Start", laat: "Drop", opnieuw: "Play again", perfect: "Perfect!", glas: "Glass!", om: "It fell!", naast: "Missed!",
    stuks: " pieces, ", perfecte: " perfect.", nieuw: " New best!",
    cafe: "Café", zolder: "Attic", dak: "Above the roofs", wolken: "In the clouds", ruimte: "Space"
  }
};
// Maten: cm = punten, hoog en breed in tekeneenheden, zwaar = gewicht
const CM = .18;                                     // 1 cm = 0,18 tekeneenheden
const SOORT = {
  viltje: { cm: 1, onder: 1, boven: 1, zwaar: 1 },
  glas:   { cm: 8, onder: .45, boven: .58, zwaar: 3 }
};

/* ============================================================
   2. TOESTAND
   fase: kaart > schuift > valt > schuift ... > om > kaart
   ============================================================ */
const I = INSTELLINGEN, $ = id => document.getElementById(id);
const doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en', record = 0;
try { taal = localStorage.getItem('arcade-taal') || taal; record = +localStorage.getItem('viltjes-record') || 0; } catch {}
let T = TEKST[taal], fase = 'kaart', kaart = 'start', tijd = 0, sinds = 0, schuif = 0, cam = 0, geluid = true, W = 0, H = 0;
let toren = [], los = null, scheef = 0, perfecten = 0, reeks = 0, verdieping = 0, stukken = [], nieuwRecord = false;

const bewaar = (sleutel, waarde) => { try { localStorage.setItem(sleutel, waarde); } catch {} };
const hoogte = () => toren.reduce((s, t) => s + SOORT[t.soort].cm, 0);          // in cm
const bovenste = () => toren[toren.length - 1];
const volgendSoort = () => toren.length % (I.glasNa + 1) === I.glasNa ? 'glas' : 'viltje';

function zetTeksten() {
  T = TEKST[taal]; document.documentElement.lang = taal;
  $('naam').textContent = T.naam; $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('geluid').textContent = geluid ? T.aan : T.uit;
  $('punten').textContent = hoogte() + ' cm'; $('plek').textContent = T[VERDIEPINGEN[verdieping][1]]; $('record').textContent = T.record + record + ' cm';
  $('kaart').hidden = fase !== 'kaart'; $('knop').className = fase === 'om' ? 'weg' : '';
  $('knop').textContent = fase !== 'kaart' ? T.laat : kaart === 'start' ? T.begin : T.opnieuw;
  if (fase !== 'kaart') return;
  $('titel').textContent = kaart === 'start' ? T.start : hoogte() + ' cm';
  $('tekst').textContent = kaart === 'start' ? T.uitleg : toren.length + T.stuks + perfecten + T.perfecte + (nieuwRecord ? T.nieuw : '');
}
let roepTijd;
function roep(t) { $('roep').textContent = t; $('roep').classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => $('roep').classList.remove('toon'), 800); }
function begin() { toren = []; stukken = []; scheef = perfecten = reeks = verdieping = 0; nieuwRecord = false; volgende(); }
function volgende() { los = { soort: volgendSoort(), x: 0, y: 0, vy: 0, nr: toren.length }; schuif = Math.random() < .5 ? -1.57 : 1.57; fase = 'schuift'; zetTeksten(); }
function actie() {
  if (fase === 'kaart' && sinds > .4) { piep(300, 500, .12); begin(); }
  else if (fase === 'schuift') { fase = 'valt'; los.vy = 0; piep(420, 260, .1); }
}

/* ============================================================
   3. EVENWICHT
   Voor elke laag kijken we waar het zwaartepunt ligt van alles wat
   erboven staat. Ligt dat buiten de laag eronder, dan valt het om.
   ============================================================ */
function evenwicht() {
  let massa = 0, moment = 0, ergst = { rand: 1, laag: 0, kant: 1 };
  for (let i = toren.length - 1; i > 0; i--) {
    const t = toren[i], o = toren[i - 1], S = SOORT[t.soort], O = SOORT[o.soort];
    massa += S.zwaar; moment += S.zwaar * t.x;
    const links = Math.max(t.x - S.onder, o.x - O.boven), rechts = Math.min(t.x + S.onder, o.x + O.boven), zp = moment / massa;
    const rand = Math.min(zp - links, rechts - zp) / Math.min(S.onder, O.boven);   // 1 = in het midden, 0 = op de rand
    if (rand < ergst.rand) ergst = { rand, laag: i, kant: zp > o.x ? 1 : -1 };
  }
  return ergst;
}
// Hoeveel de toren op hoogte y opzij zwaait
function zwaai(y) {
  const h = hoogte() * CM; if (!h) return 0;
  return Math.sin(tijd * 2.6) * (.03 + scheef ** 2 * I.wiebel) * Math.min(1, toren.length / 8) * (y / h) ** 1.4;
}
function leg(dx) {                                   // het losse stuk raakt de toren, dx naast het midden
  const s = SOORT[los.soort], o = bovenste();
  if (o && Math.abs(dx) >= SOORT[o.soort].boven + s.onder * .3) return ernaast();
  if (o && Math.abs(dx) < I.perfect) { dx = 0; perfecten++; reeks++; roep(T.perfect + (reeks > 1 ? ' ×' + reeks : '')); piep(500 + reeks * 60, 900 + reeks * 80, .2); }
  else { reeks = 0; piep(los.soort === 'glas' ? 900 : 220, los.soort === 'glas' ? 800 : 140, .1); if (los.soort === 'glas') roep(T.glas); }
  toren.push({ soort: los.soort, x: o ? o.x + dx : Math.max(-.8, Math.min(.8, dx)), nr: los.nr, plof: tijd });
  los = null;
  const e = evenwicht(); scheef = Math.max(0, Math.min(1, 1 - e.rand));
  if (e.rand <= 0) return omvallen(e);
  if (hoogte() > record) { record = hoogte(); nieuwRecord = true; bewaar('viltjes-record', record); }
  const v = VERDIEPINGEN.findLastIndex(([cm]) => hoogte() >= cm);
  if (v > verdieping) { verdieping = v; roep(T[VERDIEPINGEN[v][1]] + '!'); piep(400, 1200, .4); }
  volgende();
}
function ernaast() { stukken.push({ ...los, vx: Math.sign(los.x) * 1.5, vy: -4, d: 0, spin: Math.sign(los.x) * 4 }); los = null; roep(T.naast); einde(); }
function omvallen(e) {
  let y = 0;
  toren.forEach((t, i) => { if (i >= e.laag) stukken.push({ soort: t.soort, nr: t.nr, x: t.x + zwaai(y), y, vx: e.kant * (1 + (i - e.laag) * .35 + Math.random() * .6), vy: 1 + Math.random(), d: 0, spin: e.kant * (1.5 + Math.random() * 3) }); y += SOORT[t.soort].cm * CM; });
  toren.gevallen = toren.length - e.laag; roep(T.om); einde(e.laag);
}
let blijft = 0, eind = null;
function einde(vanaf) { eind = vanaf ?? toren.length; fase = 'om'; sinds = 0; piep(300, 60, .6, 'sawtooth'); zetTeksten(); }

function stap(dt) {
  tijd += dt; sinds += dt;
  const y = hoogte() * CM;
  if (los) {
    const p = Math.max(I.snelst, I.tempo - toren.length * I.sneller) * (bovenste()?.soort === 'glas' ? 1.3 : 1);
    if (fase === 'schuift') { schuif += dt * 2 * Math.PI / p; los.x = Math.asin(Math.sin(schuif)) * 2 / Math.PI * bereik(); los.y = y + 1.5; }
    if (fase === 'valt') { los.vy -= 38 * dt; los.y += los.vy * dt; if (los.y <= y) { los.y = y; leg(los.x - (bovenste() ? bovenste().x + zwaai(y) : 0)); } }
  }
  for (const s of stukken) { s.vy -= 16 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.d += s.spin * dt; }
  if (fase === 'om' && sinds > 1.5) { fase = 'kaart'; kaart = 'einde'; sinds = 0; zetTeksten(); }
  const doel = Math.max(0, hoogte() * CM - (fase === 'kaart' && kaart === 'einde' ? 1 : 0) - 2.2); cam += (doel - cam) * Math.min(1, dt * 4);
}
const schaal = () => Math.min(W / 8, H / 11.5), bereik = () => Math.min(3.1, W / schaal() / 2 - .9);

/* ============================================================
   4. GELUID
   ============================================================ */
let audio;
function piep(van, tot, duur, vorm = 'triangle') {
  if (!geluid) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = vorm; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(tot, t + duur);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(t + duur);
  } catch {}
}

/* ============================================================
   5. TEKENEN
   ============================================================ */
const ov = (x, y, rx, ry, kleur, r = 0) => { c.fillStyle = kleur; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); };
const vorm = (d, kleur) => { c.fillStyle = kleur; c.fill(new Path2D(d)); };
const lijn = (d, dik, kleur) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const op = (x, y, f, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
function luiaard(houding) {
  const V = '#8a6248', D = '#6a4636', G = '#f1dcb8', K = '#fbeeda';
  const arm = (d) => { lijn(d, .3, D); };
  const klauw = (x, y, r) => op(x, y, () => { c.rotate(r); lijn('M-.09 0L-.1-.2M0 0L0-.22M.09 0L.1-.2', .055, K); });
  const s = tijd * 2;
  if (houding === 'hangt') {
    arm('M-.3-.1C-.62-.4-.6-.7-.42-1'); arm('M.3-.1C.62-.4.6-.7.42-1'); klauw(-.42, -1, .2); klauw(.42, -1, -.2);
    arm('M-.25.6C-.5.8-.4 1-.3 1.05'); arm('M.25.6C.5.8.4 1 .3 1.05');
  } else if (houding === 'valt') {
    arm('M-.3 0C-.7-.2-.8-.5-.75-.8'); arm('M.3 0C.7-.2.8-.5.75-.8'); klauw(-.75, -.8, -.1); klauw(.75, -.8, .1);
    arm('M-.25.55C-.5.5-.7.35-.75.15'); arm('M.25.55C.5.5.7.35.75.15');
  } else {
    arm('M-.35.1C-.75.3-.6.75-.1.75'); arm('M.35.1C.75.3.6.75.1.75'); klauw(-.1, .75, 1.4); klauw(.1, .75, -1.4);
  }
  // lijf met ruige randjes
  ov(0, .28, .5, .6, V); ov(.06, .38, .3, .42, '#a67c5b');
  lijn('M-.48.3L-.58.42M-.45.55L-.54.68M.48.3L.58.42M.45.55L.54.68M-.2.86L-.24.96M.1.88L.12.98', .09, V);
  // hoofd
  ov(0, -.28, .46, .4, V); lijn('M-.12-.62L-.18-.76M.02-.65L.02-.8M.14-.62L.2-.74', .08, V);
  ov(0, -.24, .37, .3, G);
  ov(-.19, -.24, .16, .09, D, -.45); ov(.19, -.24, .16, .09, D, .45);
  lijn('M-.24-.24Q-.18-.18-.11-.23M.24-.24Q.18-.18.11-.23', .035, K);      // dichte oogjes
  ov(0, -.15, .085, .06, '#3b1f33'); lijn('M-.13-.06Q0 .05.13-.06', .035, '#3b1f33');
  ov(-.27, -.1, .06, .04, '#e79a83'); ov(.27, -.1, .06, .04, '#e79a83');
  if (houding === 'hangt' || houding === 'ligt') {
    c.save(); 
    c.fillStyle = '#fff3d9'; c.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const f = rustig ? i / 3 : (s / 6 + i / 3) % 1; c.globalAlpha = Math.sin(f * 3.14); c.font = (.3 + f * .35) + 'px "Lilita One",sans-serif'; c.fillText('z', .75 + f * .7, -.4 - f * 1.3); }
    c.restore();
  }
}
const ruis = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const vlak = (x, y, b, h, k) => { c.fillStyle = k; c.fillRect(x, -y - h, b, h); };        // y omhoog
const DRUK = [['#d8382f', '#fff3d9'], ['#1f7488', '#ffd28a'], ['#5d7a33', '#fff3d9'], ['#efb95c', '#3b1f33'], ['#7a3f6a', '#f0a3cc']];

function viltje(nr) {                                // rond viltje, onderkant op y = 0
  const [a, b] = DRUK[nr % DRUK.length], h = CM, r = .17;
  ov(0, 0, 1, r, '#a8865c'); c.fillStyle = '#d9bd8f'; c.fillRect(-1, -h, 2, h); ov(0, 0, 1, r, '#d9bd8f'); ov(0, -h * .45, 1, r, a); ov(0, -h * .72, 1, r, '#d9bd8f');
  ov(0, -h, 1, r, '#fff3d9'); ov(0, -h, .93, r * .9, a); ov(0, -h, .66, r * .63, b);
  if (nr % 3 === 0) ov(0, -h, .34, r * .32, a); else if (nr % 3 === 1) { ov(-.2, -h, .22, r * .26, a); ov(.2, -h, .22, r * .26, a); } else vorm(`M-.4 ${-h}L0 ${-h - .09}L.4 ${-h}L0 ${-h + .09}z`, a);
}
function glas() {                                    // vol bierglas
  const h = 8 * CM;
  vorm(`M-.45 0Q0 .1.45 0L.58 ${-h}H-.58z`, '#e9a02c'); vorm(`M.2.05Q.38.04.45 0L.58 ${-h}H.3z`, '#c97f1d'); vorm(`M-.33-.1L-.42 ${-h * .7}H-.3L-.22-.1z`, '#ffd97e');
  for (let i = 0; i < 6; i++) { const f = rustig ? ruis(i) : (tijd * .35 + ruis(i)) % 1; ov((ruis(i + 5) - .5) * .7, -.1 - f * h * .65, .03, .03, '#ffe9b0'); }
  vorm(`M-.55 ${-h * .76}Q-.3 ${-h * .68} 0 ${-h * .75}T.55 ${-h * .76}L.58 ${-h}H-.58z`, '#fff8e8'); ov(0, -h, .58, .1, '#fff'); lijn(`M-.45 0Q0 .1.45 0`, .07, '#fff3d9');
}
const stuk = (soort, nr) => soort === 'glas' ? glas() : viltje(nr);

function achtergrond(l, r, o, b) {                   // links, rechts, onder, boven (in eenheden)
  const cafe = 8.1, dak = 16.2, br = r - l;
  // lucht
  const g = c.createLinearGradient(0, -dak, 0, -48); g.addColorStop(0, '#c2607a'); g.addColorStop(.25, '#5c4a8a'); g.addColorStop(.7, '#26305f'); g.addColorStop(1, '#17132e');
  c.fillStyle = g; c.fillRect(l, -b, br, b - Math.max(o, dak - 1) + 1);
  if (b > dak) {
    for (let i = 0; i < 130; i++) { const y = 22 + ruis(i) * 70; if (y > o && y < b) ov((ruis(i + 200) - .5) * 26, -y, .03 + ruis(i + 9) * .04, .03 + ruis(i + 9) * .04, '#fff3d9'); }
    // daken en kerktoren
    for (let i = -5; i < 6; i++) { const x = i * 2.6, h = 1.6 + ruis(i + 30) * 2.2; vlak(x - 1.3, dak - 1, 2.6, h, '#4a2f55'); vorm(`M${x - 1.5} ${-dak + 1 - h}L${x} ${-dak - .3 - h}L${x + 1.5} ${-dak + 1 - h}z`, '#38234a'); vlak(x + .5, dak - 1 + h, .35, 1, '#38234a'); if (ruis(i + 60) > .4) vlak(x - .6, dak - .4 + h * .3, .45, .6, '#ffd28a'); }
    vlak(-3.5, dak, 1.5, 5.5, '#4a2f55'); vorm(`M-3.7 ${-dak - 5.5}L-2.75 ${-dak - 9}L-1.8 ${-dak - 5.5}z`, '#38234a'); ov(-2.75, -dak - 4.4, .42, .42, '#ffd28a'); lijn(`M-2.75 ${-dak - 4.4}v-.28M-2.75 ${-dak - 4.4}h.2`, .06, '#38234a');
    // wolken, maan, planeten
    for (let i = 0; i < 14; i++) { const x = (ruis(i + 80) - .5) * 11, y = 26 + i * 1.25; ov(x, -y, 1.7, .32, '#b9a7d6'); ov(x - .4, -y - .25, .8, .36, '#d6c9ea'); ov(x + .5, -y - .16, .65, .28, '#d6c9ea'); }
    ov(2.3, -50, 1.5, 1.5, '#fff0be'); ov(1.8, -50.4, .32, .3, '#e6d19a'); ov(2.8, -49.5, .42, .4, '#e6d19a'); ov(2.6, -50.8, .2, .18, '#e6d19a');
    ov(-2.4, -58, .9, .9, '#e2786a'); lijn('M-3.8-57.7Q-2.4-57.2-1-58.3', .14, '#ffd28a'); ov(2.6, -67, .7, .7, '#6fb3ae'); ov(-2.2, -76, 1.2, 1.2, '#8d7fc7');
  }
  if (o < dak) {                                      // zolder
    vlak(l, cafe, br, dak - cafe, '#6b4334'); for (let x = -8; x < 9; x++) vlak(x * 1.1, cafe, .05, dak - cafe, '#583629');
    ov(0, -13.4, 1.05, 1.05, '#4a2b25'); ov(0, -13.4, .88, .88, '#5c4a8a'); ov(.25, -13.6, .3, .3, '#fff0be'); lijn('M-.88-13.4H.88M0-14.28V-12.52', .1, '#4a2b25');
    lijn(`M-6-10L-2.6 ${-dak}M6-10L2.6 ${-dak}`, .45, '#4a2b25');
    vlak(-3.9, cafe + .6, 1.7, 1.2, '#b98a58'); vlak(-3.9, cafe + 1.15, 1.7, .14, '#e0c08f'); vlak(-3.5, cafe + 1.8, 1.1, .8, '#a87646');
    ov(3.1, -9.7, 1, 1, '#8a5533'); ov(3.1, -9.7, .78, .78, '#a86c41'); ov(3.1, -9.7, .13, .13, '#4a2b25'); lijn('M2.4-9.7H3.8M3.1-10.4V-9', .05, '#8a5533');
    vorm(`M${l - 1} ${-dak + .5}H${r + 1}V${-dak}H${l - 1}z`, '#4a2b25'); for (let i = Math.floor(l / .8); i < r / .8 + 1; i++) ov(i * .8, -dak - .05, .42, .32, i % 2 ? '#a8483f' : '#93392f');
  }
  if (o < cafe + 1) {                                 // café
    vlak(l, 0, br, cafe, '#a35a3c'); vlak(l, 0, br, 2.2, '#5f3226'); vlak(l, 2.2, br, .16, '#7d4531');
    for (let x = -5; x < 6; x++) { vlak(x * 1.5 + .15, .3, 1.2, 1.6, '#6e3c2c'); }
    // rek met flessen, spiegel en krijtbord
    ov(0, -5.3, 1.35, 1.55, '#5f3226'); ov(0, -5.3, 1.18, 1.38, '#f0b98a'); vorm('M-.6-4.5L.4-6.4L.75-6.2L-.25-4.2z', '#f9d6b3');
    for (const s of [-1, 1]) { vlak(s * 2.95 - 1.25, 4.1, 2.5, .15, '#5f3226'); for (let i = 0; i < 5; i++) { const x = s * 2.95 - .95 + i * .47, k = ['#5d7a33', '#7a3f6a', '#e9a02c', '#1f7488', '#93392f'][(i + (s > 0 ? 2 : 0)) % 5], h = .75 + ruis(i + s * 3) * .3; vlak(x - .15, 4.25, .3, h, k); vlak(x - .07, 4.25 + h, .14, .32, k); vlak(x - .15, 4.45, .3, .25, '#fff3d9'); } }
    for (const x of [-2.6, 2.6]) { lijn(`M${x} ${-cafe}V-6.9`, .05, '#3b1f33'); vorm(`M${x - .75}-6.2Q${x - .6}-7 ${x}-7Q${x + .6}-7 ${x + .75}-6.2z`, '#5d7a33'); ov(x, -6.2, .4, .16, '#fff0be'); c.globalAlpha = .13; vorm(`M${x - .7}-6.2H${x + .7}L${x + 2.2} 0H${x - 2.2}z`, '#fff0be'); c.globalAlpha = 1; }
    vlak(l, cafe - .1, br, .7, '#4a2b25'); for (let x = -6; x < 7; x++) vlak(x * 1.6, cafe - .4, .4, .32, '#4a2b25');
    // toog met tapkraan en slapende klant
    op(-3.05, 0, () => { vlak(-.16, 0, .32, 1.5, '#d9a441'); vlak(-.7, 1.4, 1.4, .3, '#efc56a'); for (const x of [-.45, .05, .5]) { vlak(x - .05, 1.1, .1, .35, '#d9a441'); vlak(x - .07, 1.7, .14, .5, '#3b1f33'); ov(x, -2.25, .11, .11, '#d8382f'); } ov(0, 0, .55, .1, '#d9a441'); });
    op(3.05, -.72, () => luiaard('hangt'), .95);
  }
  if (o < 0) { c.fillStyle = '#7d4531'; c.fillRect(l, 0, br, 9); c.fillStyle = '#c98a55'; c.fillRect(l, -.14, br, .5); c.fillStyle = '#e0a56c'; c.fillRect(l, -.14, br, .1); for (let x = -5; x < 6; x++) { c.fillStyle = '#6e3c2c'; c.fillRect(x * 2 + .2, .75, 1.6, 9); } }
}
function slurf() {                                   // de olifant houdt het volgende stuk vast
  const s = SOORT[los.soort], y = los.y + s.cm * CM, bx = los.x * .35, by = cam + H / schaal(), n = 26;
  if (fase === 'valt') { const k = (hoogte() * CM + 1.5 - los.y) * 1.2; pijp(los.x, y + k * 2 + .15, bx, by, n); } else pijp(los.x, y + .12, bx, by, n);
}
function pijp(x, y, bx, by, n) {
  for (let i = n; i >= 0; i--) { const t = i / n, u = 1 - t, mx = x + (bx - x) * .1 + .7, my = y + (by - y) * .4; ov(u * u * x + 2 * u * t * mx + t * t * bx, -(u * u * y + 2 * u * t * my + t * t * by), .2 + t * .4, .2 + t * .4, i % 4 === 2 ? '#7d6f88' : '#8d7f97'); }
  ov(x, -y + .02, .17, .12, '#c79aa5');
}
function teken() {
  const S = schaal(), voet = H - Math.max(150, S * 1.5);               // schermhoogte van de toog
  c.save(); c.translate(W / 2, voet + cam * S); c.scale(S, S);
  const l = -W / S / 2 - .1, r = -l, o = cam - (H - voet) / S, b = cam + voet / S + .1;
  achtergrond(l, r, o, b);
  if (record && fase !== 'kaart' && record > hoogte()) { c.globalAlpha = .8; c.setLineDash([.2, .15]); lijn(`M${l} ${-record * CM}H${r}`, .05, '#fff3d9'); c.setLineDash([]); c.globalAlpha = 1; }
  let y = 0; const n = fase === 'om' || (fase === 'kaart' && kaart === 'einde') ? eind : toren.length;
  if (n) ov(toren[0].x, .06, 1.15, .16, 'rgba(60,25,20,.35)');
  for (let i = 0; i < n; i++) { const t = toren[i], p = Math.max(0, 1 - (tijd - t.plof) * 6); op(t.x + zwaai(y), -y, () => { c.scale(1 + p * .08, 1 - p * .2); stuk(t.soort, t.nr); }); y += SOORT[t.soort].cm * CM; }
  for (const s of stukken) if (s.y > o - 3) op(s.x, -s.y, () => { c.rotate(s.d); stuk(s.soort, s.nr); });
  if (los) { slurf(); op(los.x, -los.y, () => stuk(los.soort, los.nr)); }
  c.restore();
}

/* ============================================================
   6. DE LUS EN DE BEDIENING
   ============================================================ */
function maat() { const d = Math.min(2, devicePixelRatio || 1); W = doek.clientWidth; H = doek.clientHeight; doek.width = W * d; doek.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
let vorige = 0, rest = 0;
function lus(nu) {
  rest += Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu;
  while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  teken(); requestAnimationFrame(lus);
}
new ResizeObserver(maat).observe(doek); maat(); zetTeksten();
$('spel').addEventListener('pointerdown', e => { if (e.button === 0 && !e.target.closest('#knoppen')) actie(); });
$('knop').addEventListener('click', e => { if (e.detail === 0) actie(); });
$('knoppen').addEventListener('click', e => { if (e.detail) document.activeElement.blur(); });   // na een klik werkt de spatiebalk weer voor het spel
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !document.activeElement.closest('#knoppen')) { e.preventDefault(); if (!e.repeat) actie(); } });
$('geluid').onclick = () => { geluid = !geluid; zetTeksten(); };
$('taal').onclick = () => { taal = taal === 'nl' ? 'en' : 'nl'; bewaar('arcade-taal', taal); zetTeksten(); };
requestAnimationFrame(lus);
