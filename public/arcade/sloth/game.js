// Luiaard lancering — gewone JavaScript, geen bouwstap.
// Instellingen, dieren en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  zwaartekracht: 14,     // hoger = valt sneller, moeilijker
  valHoogte: 6.2,        // hoe hoog de luiaard hangt (meter)
  slagHoogte: 1.8,       // ideale hoogte om te raken
  raakZone: 1.15,        // hoeveel meter je ernaast mag zitten
  kracht: 50,            // snelheid bij een perfecte mep
  hoek: 38,              // vertrekhoek bij een perfecte mep (graden)
  hoekVerschil: 30,      // vroeg slaan = steiler, laat slaan = vlakker
  stuiter: 0.48,         // 0 = plof, 1 = eeuwig stuiteren
  worpen: 5,             // aantal worpen per ronde
  wind: 4,               // sterkste wind (0 = nooit wind)
  tussenruimte: [16, 44] // kleinste en grootste afstand tussen twee dieren (meter)
};
// Alle tekst op het scherm, per taal.
// "reacties" = tekst na een worp: de eerste regel waarvan je de afstand haalt, telt.
const TEKST = {
  nl: {
    naam: "Luiaard lancering", record: "Verste: ", aan: "Geluid aan", uit: "Geluid uit",
    start: "Hij slaapt nog", uitleg: "Klik één keer om hem te laten vallen en nog eens om te meppen. Je krijgt vijf worpen, het totaal telt.",
    los: "Laat los", mep: "Mep!", volgende: "Volgende worp", nieuweRonde: "Nieuwe ronde",
    mee: "Wind mee ", tegen: "Wind tegen ", geenWind: "Geen wind",
    perfect: "Perfect!", vroeg: "Vroeg!", laat: "Laat!",
    verste: "Je verste worp ooit! ", totaal: " Totaal: ", ronde: "Ronde: ", laatste: "Laatste worp ", verst: ", verste ",
    rondrecord: "Nieuw rondrecord!", besteRonde: "Je beste ronde is ",
    reacties: [
      [700, "Legendarisch", "Hij werd op een ander continent wakker."],
      [450, "Overzee", "Hij kan niet zwemmen. Hij slaapt, dus dat merkt hij niet."],
      [300, "Strandvakantie", "Zonnecrème vergeten."],
      [150, "Diep in de jungle", "Eindelijk thuis, en hij heeft het niet door."],
      [75,  "Niet slecht", "Hij draaide zich halverwege nog eens om."],
      [1,   "Een klein tikje", "Hij heeft er niets van gemerkt."],
      [0,   "Plof", "Gemist. Hij slaapt gewoon verder."]
    ]
  },
  en: {
    naam: "Sloth launch", record: "Furthest: ", aan: "Sound on", uit: "Sound off",
    start: "He's still asleep", uitleg: "Click once to drop him and again to whack him. You get five throws and the total counts.",
    los: "Let go", mep: "Whack!", volgende: "Next throw", nieuweRonde: "New round",
    mee: "Tailwind ", tegen: "Headwind ", geenWind: "No wind",
    perfect: "Perfect!", vroeg: "Early!", laat: "Late!",
    verste: "Your furthest throw ever! ", totaal: " Total: ", ronde: "Round: ", laatste: "Last throw ", verst: ", furthest ",
    rondrecord: "New best round!", besteRonde: "Your best round is ",
    reacties: [
      [700, "Legendary", "He woke up on another continent."],
      [450, "Overseas", "He can't swim. He's asleep, so he won't notice."],
      [300, "Beach holiday", "Forgot the sunscreen."],
      [150, "Deep in the jungle", "Home at last, and he has no idea."],
      [75,  "Not bad", "He rolled over halfway there."],
      [1,   "Just a tap", "He didn't feel a thing."],
      [0,   "Thud", "Missed. He just keeps sleeping."]
    ]
  }
};
// De reis: elk gebied loopt "tot" een aantal meter. "dieren" = wat er kan staan
// (zet iets er twee keer in en het komt dubbel zo vaak voor).
const GEBIEDEN = [
  { naam: { nl: "Savanne", en: "Savanna" }, tot: 150, dieren: ["nijlpaard", "nijlpaard", "struisvogel", "giraf", "poel", "poel"],
    lucht: ["#c2486b", "#f28a5f", "#ffd28a"], berg: "#d9705f", top: "#ffe0bd", vlakte: "#d98a4c", bos: "#c9743f", grond: "#e0a44a", grond2: "#c98336", gras: "#a8762c" },
  { naam: { nl: "Jungle", en: "Jungle" }, tot: 300, dieren: ["aap", "aap", "nijlpaard", "poel", "poel"],
    lucht: ["#1f6b66", "#6fb58a", "#e6e59c"], berg: "#4b8c66", top: "#7db488", vlakte: "#55874a", bos: "#3f6e3a", grond: "#7f9a40", grond2: "#5c7a33", gras: "#3f5f2a" },
  { naam: { nl: "Strand", en: "Beach" }, tot: 450, dieren: ["parasol", "parasol", "krab", "poel"],
    lucht: ["#1c78a8", "#7fcfdc", "#fde9c0"], berg: "#6fb3ae", top: "#a5d6c8", vlakte: "#58b3bd", bos: "#48a5b4", grond: "#f4d998", grond2: "#e2bd74", gras: "#b99a52" },
  { naam: { nl: "Open zee", en: "Open sea" }, tot: Infinity, ruimte: 3, dieren: ["walvis", "dolfijn", "dolfijn"],
    lucht: ["#264f8f", "#5aa9d0", "#d4eee6"], berg: "#5b9cbd", top: "#c9e6ea", vlakte: "#3f8fb3", bos: "#3684a8", grond: "#2b9aa6", grond2: "#1f7488", gras: "#8fd8d6" }
];
// Wat elk dier doet.  stuiter = omhoog, rit = lift op de rug, slinger = harder weg, rem = afremmen
const DIEREN = {
  nijlpaard:   { doet: "stuiter", hoog: 1.9, breed: 1.9, op: 13, roep: { nl: "Boing!", en: "Boing!" } },
  parasol:     { doet: "stuiter", hoog: 2.6, breed: 1.8, op: 15, roep: { nl: "Parasol!", en: "Parasol!" } },
  walvis:      { doet: "stuiter", hoog: 2.2, breed: 2.6, op: 20, roep: { nl: "Walvis!", en: "Whale!" } },
  struisvogel: { doet: "rit", hoog: 2.1, breed: 1.4, snelheid: 17, duur: [1, 2.6], roep: { nl: "Lift!", en: "Free ride!" } },
  krab:        { doet: "rit", hoog: 1.1, breed: 1.5, snelheid: 9, duur: [1, 3], roep: { nl: "Krabbentaxi!", en: "Crab taxi!" } },
  dolfijn:     { doet: "rit", hoog: 1, breed: 1.7, snelheid: 20, duur: [.8, 2.2], roep: { nl: "Dolfijn!", en: "Dolphin!" } },
  giraf:       { doet: "slinger", hoog: 5.6, breed: 1.1, vooruit: 5, op: 14, roep: { nl: "Giraf!", en: "Giraffe!" } },
  aap:         { doet: "slinger", hoog: 8, laag: 3.5, breed: 1.7, vooruit: 8, op: 15, roep: { nl: "Aap!", en: "Monkey!" } },
  poel:        { doet: "rem", hoog: .5, breed: 4.6, roep: { nl: "Plons!", en: "Splash!" } }
};

/* ============================================================
   2. TOESTAND: wat er nu bezig is
   fase: klaar > valt > vliegt > gedaan
   ============================================================ */
const I = INSTELLINGEN, $ = id => document.getElementById(id);
const doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const L = { x: 0, y: I.valHoogte, vx: 0, vy: 0, draai: 0, spin: 0 };   // de luiaard
const cam = { x: 0, y: 0, zoom: 1 };
let fase = 'klaar', slag = -1, geslagen = false, pauze = 0, tijd = 0, eindTijd = 0, schud = 0;
let stof = [], dieren = [], rit = null, wind = 0, scores = [], waar = 0, record = 0, besteRonde = 0, geluid = true, laatste = null, W = 0, H = 0;
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en';
try { taal = localStorage.getItem('arcade-taal') || taal; record = +localStorage.getItem('luiaard-record') || 0; besteRonde = +localStorage.getItem('luiaard-ronde') || 0; } catch {}

const tussenin = (a, b) => a + Math.random() * (b - a), kies = l => l[Math.floor(Math.random() * l.length)];
const gebiedOp = x => GEBIEDEN.findIndex(g => x < g.tot);
const som = () => scores.reduce((a, b) => a + b, 0);

function nieuwLandschap() {            // elke worp andere dieren en andere wind
  dieren = []; let x = 40 + Math.random() * 40;
  while (x < 2500) {
    const g = gebiedOp(x), soort = kies(GEBIEDEN[g].dieren);
    if (g === gebiedOp(x + 6) && g === gebiedOp(x - 6)) dieren.push({ x, soort, raak: -1 });
    x += tussenin(...I.tussenruimte) * (GEBIEDEN[g].ruimte || 1);
  }
  wind = Math.round(tussenin(-I.wind, I.wind));
}
function toonWorpen() {
  $('worpen').innerHTML = Array.from({ length: I.worpen }, (_, i) =>
    `<span class="${i < scores.length ? 'af' : i === scores.length ? 'nu' : ''}">${scores[i] ?? i + 1}</span>`).join('');
}
function zetTeksten() {                 // alle tekst op het scherm, in de gekozen taal
  const T = TEKST[taal];
  document.documentElement.lang = taal; $('naam').textContent = T.naam;
  $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('geluid').textContent = geluid ? T.aan : T.uit;
  $('gebied').textContent = GEBIEDEN[waar].naam[taal]; $('record').textContent = T.record + record + ' m';
  $('wind').textContent = wind ? (wind > 0 ? T.mee : T.tegen) + (wind > 0 ? '›' : '‹').repeat(Math.abs(wind)) : T.geenWind;
  const over = I.worpen - scores.length;
  $('knop').textContent = fase === 'klaar' ? T.los : fase !== 'gedaan' ? T.mep : over ? T.volgende : T.nieuweRonde;
  if (!laatste) { $('titel').textContent = T.start; $('tekst').textContent = T.uitleg; return; }
  const { m, verste, beste } = laatste, r = T.reacties.find(r => m >= r[0]);
  if (over) {
    $('titel').textContent = m ? r[1] + ': ' + m + ' m' : r[1];
    $('tekst').textContent = (verste ? T.verste : '') + r[2] + T.totaal + som() + ' m.';
  } else {
    $('titel').textContent = T.ronde + som() + ' m';
    $('tekst').textContent = T.laatste + m + ' m' + T.verst + Math.max(...scores) + ' m. ' + (beste ? T.rondrecord : T.besteRonde + besteRonde + ' m.');
  }
}
let roepTijd;
function roep(tekst) { $('roep').textContent = tekst; $('roep').classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => $('roep').classList.remove('toon'), 700); }

function opnieuw() {
  if (scores.length >= I.worpen) scores = [];
  Object.assign(L, { x: 0, y: I.valHoogte, vx: 0, vy: 0, draai: 0, spin: 0 });
  Object.assign(cam, { x: 0, y: 0, zoom: 1 });
  fase = 'klaar'; slag = -1; geslagen = false; rit = null; stof = []; waar = 0;
  nieuwLandschap(); toonWorpen();
  $('kaart').hidden = true; $('knop').hidden = false; zetTeksten();
}
function actie() {
  if (fase === 'klaar') { fase = 'valt'; $('kaart').hidden = true; zetTeksten(); piep(500, 300, .15); }
  else if (fase === 'valt' && slag < 0) { slag = 0; piep(180, 420, .12); }
  else if (fase === 'gedaan' && tijd - eindTijd > .5) opnieuw();
}
function bewaar(sleutel, waarde) { try { localStorage.setItem(sleutel, waarde); } catch {} }
function klaar() {
  fase = 'gedaan'; eindTijd = tijd;
  const m = Math.max(0, Math.round(L.x)), verste = m > record;
  if (verste) { record = m; bewaar('luiaard-record', m); }
  scores.push(m); toonWorpen();
  const beste = scores.length >= I.worpen && som() > besteRonde;
  if (beste) { besteRonde = som(); bewaar('luiaard-ronde', besteRonde); }
  laatste = { m, verste, beste };
  $('kaart').hidden = false; $('knop').hidden = false; zetTeksten();
}

/* ============================================================
   3. NATUURKUNDE: 120 keer per seconde een klein stapje
   ============================================================ */
function stap(dt) {
  tijd += dt; schud = Math.max(0, schud - dt * 3);
  for (const s of stof) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 12 * dt; }
  stof = stof.filter(s => s.t < .8);
  if (pauze > 0) { pauze -= dt; return; }
  if (slag >= 0 && slag < 1) slag = Math.min(1, slag + dt / .24);

  if (fase === 'valt') {
    L.vy -= I.zwaartekracht * dt; L.y += L.vy * dt; L.draai += dt * .5;
    if (slag >= .3 && !geslagen) {                 // de slurf passeert het raakpunt
      geslagen = true;
      const fout = (L.y - I.slagHoogte) / I.raakZone;   // 0 = perfect, + = vroeg, - = laat
      if (Math.abs(fout) <= 1) mep(fout);
    }
    if (fase === 'valt' && L.y <= .45) { L.y = .45; L.x = 0; wolk(0, 0, 10, '#d9a45c'); piep(120, 50, .25); klaar(); }
  } else if (fase === 'vliegt') {
    if (rit) {                                     // hij lift mee op een rug
      const d = DIEREN[rit.soort]; rit.tijd -= dt; rit.x += d.snelheid * dt;
      L.x = rit.x; L.y = d.hoog + .35 + Math.abs(Math.sin(tijd * 12)) * .2; L.draai *= .9;
      if (rit.tijd <= 0) { L.vx = d.snelheid + 5; L.vy = 13; L.spin = -9; rit = null; piep(200, 620, .25); }
    } else {
      L.vy -= I.zwaartekracht * dt; if (L.y > 1) L.vx += wind * dt;
      L.x += L.vx * dt; L.y += L.vy * dt; L.draai += L.spin * dt;
      const b = dieren.find(b => { const d = DIEREN[b.soort]; return b.raak < 0 && Math.abs(L.x - b.x) < d.breed && L.y < d.hoog && L.y > (d.laag || 0) && (d.doet === 'slinger' || L.vy <= 0); });
      if (b) ontmoet(b, DIEREN[b.soort]);
      else if (L.y <= .45) {
        const zee = gebiedOp(L.x) === 3; L.y = .45;
        if (L.vy < -2.5) { wolk(L.x, 0, zee ? 14 : 8, zee ? '#d4eee6' : GEBIEDEN[gebiedOp(Math.max(0, L.x))].grond2); piep(zee ? 600 : 170, 70, .14); L.vy *= -I.stuiter; L.vx *= .76; }
        else { L.vy = 0; L.vx -= Math.sign(L.vx) * 11 * dt; }
        L.spin = -L.vx * .7;
        if (Math.abs(L.vx) < .4 && L.vy === 0) { L.vx = 0; klaar(); }
      }
    }
    const g = gebiedOp(L.x); if (g > waar) { waar = g; zetTeksten(); roep(GEBIEDEN[g].naam[taal] + '!'); }
  }
}
function ontmoet(b, d) {               // de luiaard raakt een dier (of een poel)
  b.raak = tijd; roep(d.roep[taal]);
  if (d.doet === 'stuiter') { L.y = d.hoog; L.vy = Math.max(d.op, -L.vy * .85); L.vx = Math.max(L.vx, 12); piep(140, 520, .3); wolk(L.x, L.y, 6, '#fff3d9'); }
  if (d.doet === 'slinger') { L.vy = Math.max(d.op, L.vy); L.vx = Math.max(L.vx, 10) + d.vooruit; L.spin = -12; piep(300, 900, .3); wolk(L.x, L.y, 8, '#fff3d9'); }
  if (d.doet === 'rit') { b.tijd = tussenin(...d.duur); L.x = b.x; rit = b; piep(400, 700, .2, 'square'); }
  if (d.doet === 'rem') { L.y = .45; L.vx *= .5; L.vy = 0; piep(700, 90, .35); wolk(L.x, 0, 22, '#bfe6e4'); }
}
function mep(fout) {
  const a = (I.hoek + I.hoekVerschil * fout) * Math.PI / 180, v = I.kracht * (1 - .38 * fout ** 2);
  L.vx = Math.cos(a) * v; L.vy = Math.sin(a) * v; L.spin = -9;
  fase = 'vliegt'; $('knop').hidden = true;
  const T = TEKST[taal]; roep(Math.abs(fout) < .2 ? T.perfect : fout > .6 ? T.vroeg : fout < -.6 ? T.laat : T.mep); pauze = rustig ? 0 : .09; schud = rustig ? 0 : 1;
  wolk(L.x, L.y, 14, '#fff3d9'); piep(90, 640, .28, 'square');
}
function wolk(x, y, n, kleur) {
  for (let i = 0; i < n; i++) stof.push({ x, y, vx: (Math.random() - .4) * 9, vy: Math.random() * 7, t: 0, r: .12 + Math.random() * .22, kleur });
}

/* ============================================================
   4. GELUID: korte toontjes, geen bestanden nodig
   ============================================================ */
let audio;
function piep(van, naar, duur, vorm = 'triangle') {
  if (!geluid) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = vorm; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(naar, t + duur);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(t + duur);
  } catch {}
}

/* ============================================================
   5. TEKENEN: 1 eenheid = 1 meter, y omhoog is negatief
   ============================================================ */
const ov = (x, y, rx, ry, kleur, r = 0) => { c.fillStyle = kleur; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); };
const vorm = (d, kleur) => { c.fillStyle = kleur; c.fill(new Path2D(d)); };
const lijn = (d, dik, kleur) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const ruis = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };   // vaste "toevalswaarde" per plek
const op = (x, y, f, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };

function acacia(stam, blad, licht) {   // boom van 5 meter hoog
  lijn('M0 .1C.1-1.5-.2-2.2.1-3M.05-2.2C-.6-3-1.2-3.3-1.8-3.8M.1-2.7C.6-3.3 1.2-3.5 1.9-3.9', .28, stam);
  ov(-1.5, -4, 1.9, .5, blad); ov(1.5, -4.15, 2.1, .5, blad); ov(0, -4.6, 2.3, .55, blad);
  if (licht) { ov(.5, -4.8, 1.6, .22, licht); ov(2, -4.35, 1.2, .18, licht); }
}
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
    c.save(); if (houding === 'ligt') c.rotate(-L.draai);
    c.fillStyle = '#fff3d9'; c.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const f = rustig ? i / 3 : (s / 6 + i / 3) % 1; c.globalAlpha = Math.sin(f * 3.14); c.font = (.3 + f * .35) + 'px "Lilita One",sans-serif'; c.fillText('z', .75 + f * .7, -.4 - f * 1.3); }
    c.restore();
  }
}
function olifant() {      // staat links van de luiaard, kijkt naar rechts
  const G = '#8d7f97', D = '#6c5f7b', P = '#c79aa5', adem = rustig ? 0 : Math.sin(tijd * 2) * .03;
  ov(-3.6, .02, 2.4, .16, '#a9642f');
  for (const x of [-4.75, -3.0]) vorm(`M${x - .38}-1.6h.76V0h-.76z`, D);
  lijn('M-5.6-2.3C-6-1.9-6-1.5-5.85-1.2', .1, D); lijn('M-5.85-1.2l-.05.25', .2, '#3b1f33');
  ov(-3.95, -2.15 - adem, 1.75, 1.3, G);
  c.save(); c.beginPath(); c.ellipse(-3.95, -2.15 - adem, 1.75, 1.3, 0, 0, 7); c.clip(); ov(-4.1, -1, 2.1, .75, D); c.restore();
  for (const x of [-5.1, -3.35]) { vorm(`M${x - .4}-1.7h.8V0h-.8z`, G); for (const i of [-.24, 0, .24]) ov(x + i, -.07, .09, .08, K2); }
  // slurf: hoek loopt van naar achter hangend tot hoog vooruit
  const p = slag < 0 ? 0 : slag, zacht = p < .3 ? p / .3 : 1 + (p - .3) / .7 * .75;
  const h = (105 - 90 * zacht) * Math.PI / 180 + (slag < 0 && !rustig ? Math.sin(tijd * 1.7) * .05 : 0);
  const sx = -1.85, sy = -2.35, len = 2.05, ex = sx + Math.cos(h) * len, ey = sy + Math.sin(h) * len;
  const bx = sx + Math.cos(h + .55) * 1.15, by = sy + Math.sin(h + .55) * 1.15;
  if (slag > 0 && slag < .9) { c.globalAlpha = .45; c.strokeStyle = '#fff3d9'; c.lineWidth = .5; c.lineCap = 'butt'; c.beginPath(); c.arc(sx, sy, len * .95, h + .15, Math.min(h + 1.1, 1.83)); c.stroke(); c.globalAlpha = 1; }
  for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; ov(u * u * sx + 2 * u * t * bx + t * t * ex, u * u * sy + 2 * u * t * by + t * t * ey, .42 - .22 * t, .42 - .22 * t, G); }
  ov(ex, ey, .13, .13, P);
  ov(-2.35, -2.75, .95, .88, G);
  vorm('M-1.95-2.15C-1.8-1.75-1.4-1.6-1-1.75C-1.3-1.95-1.45-2.1-1.5-2.35z', '#fff3d9');
  op(-2.95, -2.8, () => { c.rotate(rustig ? 0 : Math.sin(tijd * 1.3) * .06); vorm('M.35-.75C-.5-1.25-1.25-.6-1.1.2C-1 .95-.3 1.15.1.7C.4.35.5-.3.35-.75z', D); vorm('M.15-.5C-.45-.85-.95-.4-.85.15C-.75.7-.3.8 0 .45C.2.2.25-.2.15-.5z', P); });
  ov(-1.98, -2.95, .1, .12, '#3b1f33'); ov(-1.95, -2.99, .035, .035, '#fff'); lijn('M-2.15-3.2Q-1.98-3.3-1.82-3.18', .06, D);
}
const K2 = '#e8d9d4';
function nijlpaard(plet) {
  op(0, 0, () => {
    c.scale(1 + plet * .12, 1 - plet * .3);
    ov(0, .02, 2, .13, '#a9642f'); for (const x of [-1.1, -.5, .5, 1]) vorm(`M${x - .22}-.6h.44V0h-.44z`, '#74506a');
    ov(-.1, -.95, 1.5, .8, '#9a6d86'); ov(-.3, -1.35, .9, .25, '#b88ba0');
    ov(1.35, -1.05, .62, .5, '#9a6d86'); ov(1.75, -.85, .5, .38, '#b88ba0');
    ov(1.1, -1.55, .13, .15, '#74506a'); ov(1.45, -1.3, .07, .08, '#3b1f33'); ov(1.95, -1.05, .05, .04, '#3b1f33');
    lijn('M1.4-.68Q1.75-.55 2.1-.72', .05, '#74506a');
  });
}
function poel() {
  ov(0, .55, 5.4, .55, '#a9642f'); ov(0, .5, 5, .42, '#3f8f94'); ov(-.8, .4, 3, .14, '#8fcfca');
  for (const x of [-4.9, -4.6, 4.7, 5]) lijn(`M${x} .5Q${x + .1}-.4 ${x + .25}-1`, .07, '#5d6b2e');
}

function been(x, y, zwaai, dik, kleur, snel) {   // poot die rent als "snel" waar is
  const h = snel ? Math.sin(tijd * 22 + zwaai) * .6 : 0; lijn(`M${x} ${y}L${x + h * .5} ${y / 2}L${x + h} 0h.22`, dik, kleur);
}
function struisvogel(b) {
  const ren = rit === b;
  ov(0, .02, .9, .08, 'rgba(90,40,30,.3)'); been(-.15, -1.1, 0, .1, '#e8a58c', ren); been(.2, -1.1, 3.1, .1, '#e8a58c', ren);
  lijn('M.6-1.6C1.1-2 .8-2.7 1.1-3.2', .17, '#e8a58c');
  ov(0, -1.5, .85, .55, '#3b2f3f'); ov(-.75, -1.75, .4, .25, '#fff3d9', .5); ov(-.1, -1.45, .5, .3, '#57465c');
  ov(1.15, -3.3, .24, .2, '#e8a58c'); vorm('M1.3-3.42L1.75-3.25L1.3-3.15z', '#d8883f'); ov(1.2, -3.36, .06, .07, '#3b1f33'); lijn('M1-3.48L.92-3.65M1.1-3.5L1.1-3.68', .05, '#3b2f3f');
}
function giraf(b) {
  const G = '#efb95c', V = '#b5652f', buig = b.raak < 0 ? 0 : Math.sin((tijd - b.raak) * 14) * Math.exp(-(tijd - b.raak) * 3) * .3;
  ov(-.5, .02, 1.5, .1, 'rgba(90,40,30,.3)'); for (const x of [-1.3, -1, .15, .45]) lijn(`M${x}-1.7V-.05`, .2, x === -1 || x === .15 ? '#d29c45' : G);
  ov(-.45, -1.95, 1.15, .6, G); lijn('M-1.55-2.1Q-1.85-1.7-1.75-1.3', .07, V);
  for (const [x, y] of [[-1, -2], [-.6, -1.75], [-.4, -2.2], [0, -1.85]]) ov(x, y, .18, .14, V);
  op(.4, -2.1, () => { c.rotate(buig); lijn('M0 0L.45-2.9', .42, G); for (let i = 1; i < 6; i++) ov(.08 * i, -.5 * i, .1, .13, V);
    ov(.75, -3.1, .46, .24, G, .25); ov(1.05, -3, .2, .17, '#fbe0ae'); lijn('M.45-3.3L.4-3.65M.62-3.32L.62-3.68', .07, V); ov(.65, -3.17, .06, .07, '#3b1f33'); ov(.3, -3.2, .2, .09, G, -.4); });
}
function aap(b) {
  const h = b.raak < 0 ? Math.sin(tijd * 1.6 + b.x) * .06 : Math.sin((tijd - b.raak) * 5) * Math.exp(-(tijd - b.raak)) * .5, V = '#5a3a35', G = '#e9c39a';
  op(0, -30, () => { c.rotate(h * .3); c.translate(0, 24);
    lijn('M0-26V1', .13, '#4e6b2c'); lijn('M.1-.5C.2-1-.1-1.4 0-1.8', .2, V); lijn('M-.2 1.2C-1 1.6-1.1.9-.7.7', .12, V);
    lijn('M.2.2C.8.3 1.1.1 1.3-.3', .2, V); lijn('M-.2 1C-.3 1.5-.1 1.7.2 1.8M.2 1C.4 1.4.6 1.5.8 1.5', .2, V);
    ov(0, .5, .45, .65, V); ov(.08, .55, .27, .42, G); ov(0, -.4, .42, .38, V); ov(-.42, -.4, .15, .16, G); ov(.42, -.4, .15, .16, G);
    ov(0, -.35, .3, .27, G); ov(-.11, -.43, .05, .07, '#3b1f33'); ov(.11, -.43, .05, .07, '#3b1f33'); lijn('M-.12-.24Q0-.12.12-.24', .045, '#3b1f33'); });
}
function parasol(b) {
  const p = b.raak < 0 ? 0 : Math.sin((tijd - b.raak) * 16) * Math.exp(-(tijd - b.raak) * 4) * .3;
  ov(0, .1, 1.8, .14, '#cfa75f'); lijn('M0 .05V-2.5', .1, '#fff3d9'); c.scale(1, 1 - p);
  vorm('M-1.9-1.7C-1.6-3.1 1.6-3.1 1.9-1.7z', '#d8382f'); vorm('M-1.15-1.7C-1-2.5-.5-2.7 0-2.75C-.3-2.5-.45-2-.45-1.7zM1.15-1.7C1-2.5.5-2.7 0-2.75C.3-2.5.45-2 .45-1.7z', '#fff3d9');
}
function krab(b) {
  const w = rit === b ? Math.sin(tijd * 26) * .15 : 0, R = '#e2543f', D = '#b23a34';
  for (const i of [-1, 1]) { for (const k of [.45, .7, .95]) lijn(`M${i * k}-.45L${i * (k + .35)}-.35L${i * (k + .4) + w} 0`, .09, D); lijn(`M${i * .8}-.6L${i * 1.35}-.95`, .15, D); ov(i * 1.4, -1.15, .3, .24, R); vorm(`M${i * 1.4}-1.15L${i * 1.25}-1.5L${i * 1.6}-1.45z`, '#f4d998'); lijn(`M${i * .25}-.85V-1.15`, .07, D); ov(i * .25, -1.2, .12, .12, '#fff'); ov(i * .25 + .03, -1.2, .06, .06, '#3b1f33'); }
  ov(0, -.6, .95, .45, R); ov(-.15, -.78, .5, .14, '#f0806a'); lijn('M-.2-.5Q0-.35.2-.5', .05, '#3b1f33');
}
function walvis(b) {
  const o = Math.sin(tijd * 1.5 + b.x) * .08; c.translate(0, o);
  if (b.raak >= 0 && tijd - b.raak < 1.2) lijn('M.6-1.9V-5M.6-4.8Q.2-5.8-.5-5.2M.6-4.8Q1-5.8 1.7-5.2', .28, '#d4eee6');
  vorm('M-2.5.3C-2.6-1.5-.8-2.1.6-2C2.2-1.9 2.9-.8 2.7.3z', '#35517f'); vorm('M.2.3C.6-.4 1.8-.6 2.72-.4L2.7.3z', '#c9dcea');
  vorm('M-2.3-.1C-3-.4-3.2-1-3.2-1.6C-3.6-1.9-4-2-4.3-1.8C-4-1.3-3.7-1.2-3.4-1.1C-3.3-.5-3 .2-2.3.3z', '#2b4169'); ov(1.75, -.85, .09, .11, '#0f1b30'); ov(-.4, -1.55, 1.1, .18, '#5876a5', -.08);
  lijn('M-3 .3Q0 .05 3 .3', .12, '#8fd8d6');
}
function dolfijn(b) {
  c.translate(0, rit === b ? Math.sin(tijd * 9) * .15 : Math.sin(tijd * 2 + b.x) * .1);
  vorm('M-1.9.1C-1.6-.9-.3-1.25.6-1.05C1.2-.95 1.5-.7 1.6-.5L2.2-.35C2-.1 1.6-.05 1.3 0C.4.3-1 .3-1.9.1z', '#6f8fb0'); vorm('M-.5-1C-.6-1.5-.9-1.7-1.2-1.75C-1-1.4-1-1.1-1-.75z', '#557294');
  vorm('M-1.7.1C-2.1-.2-2.3-.7-2.7-.8C-2.6-.3-2.5.1-2.1.3z', '#557294'); ov(.9, -.05, .7, .16, '#dfeaf0', -.12); ov(1.1, -.62, .07, .08, '#1a2738'); lijn('M-2.3.3Q0 .05 2.3.3', .1, '#8fd8d6');
}
const TEKEN = { nijlpaard: b => nijlpaard(b.raak < 0 ? 0 : Math.max(0, 1 - (tijd - b.raak) * 3)), poel, struisvogel, giraf, aap, parasol, krab, walvis, dolfijn };
function palm() {
  lijn('M0 .1C.1-2 .3-3 .9-4.6', .26, '#9a6b45'); for (const [x, y] of [[-1.6, .4], [-1.3, -.7], [.1, -1.3], [1.5, -.6], [1.7, .5]]) lijn(`M.9-4.6Q${.9 + x * .5} ${-5.3 + y * .3} ${.9 + x} ${-4.5 + y}`, .3, '#3f8f5a');
  ov(.75, -4.4, .16, .16, '#6a4636'); ov(1.05, -4.35, .16, .16, '#6a4636');
}
function oerboom(k) {
  vorm('M-.7.1C-.3-1-.4-6-.5-12H.6C.5-6 .4-1 .9.1z', '#4d5a35'); ov(-1.2, -7.6, 2.4, .9, '#3f6e3a'); ov(1.4, -8.6, 2.6, 1, '#4b7f42'); ov(0, -10.4, 3.4, 1.5, '#3f6e3a'); ov(.6, -10.9, 2.2, .7, '#5f9650');
  if (k > .5) lijn('M-1.9-7.2C-2.1-5.5-1.7-4.5-1.9-3.4', .1, '#5f9650');
}
const meng = (a, b, t) => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t)) + ')';

function teken() {
  // kleuren van het gebied, met een zachte overgang van 40 meter
  const gi = gebiedOp(cam.x), hier = GEBIEDEN[gi], volg = GEBIEDEN[gi + 1] || hier, over = Math.max(0, 1 - (hier.tot - cam.x) / 40) || 0;
  const kl = k => meng(hier[k], volg[k], over);
  const basis = Math.min(H / 11.4, W / 8.6), S = basis * cam.zoom, grond = H * .73;
  const X = (x, diep = 1) => W * Math.min(.5, .36 + 60 / W) + (x - cam.x * diep) * S;       // meter -> scherm
  const gy = grond + cam.y * S, links = cam.x - W * .6 / S, rechts = cam.x + W * .75 / S;
  const lucht = c.createLinearGradient(0, 0, 0, grond);
  [0, .55, 1].forEach((p, i) => lucht.addColorStop(p, meng(hier.lucht[i], volg.lucht[i], over)));
  c.fillStyle = lucht; c.fillRect(0, 0, W, H);
  c.save(); if (schud) c.translate(Math.sin(tijd * 90) * 7 * schud, Math.cos(tijd * 70) * 5 * schud);

  // zon en bergen (ver weg, bewegen traag)
  const ver = grond + cam.y * S * .25, R = Math.min(W, H) * .17;
  ov(W * .74, ver - R * .95, R * 1.35, R * 1.35, 'rgba(255,240,190,.25)'); ov(W * .74, ver - R * .95, R, R, '#fff0be');
  const bb = Math.max(420, W * .7);
  for (let i = -1; i < 4; i++) op(((i * bb - cam.x * 1.2) % (bb * 4) + bb * 5) % (bb * 4) - bb, ver, () => {
    const k = .7 + ruis(i + 9) * .5; c.scale(bb / 100, bb / 100 * k);
    vorm('M-10 1C15-3 28-24 38-25C42-26 50-26 54-25C66-23 78-4 112 1z', kl('berg')); vorm('M31-20C35-25 38-25.5 42-25.6C48-26 52-25.7 56-24C54-21 52-22 50-19C47-22 44-19 41-21C38-18 35-21 31-20z', kl('top'));
  });
  c.fillStyle = kl('vlakte'); c.fillRect(-20, ver, W + 40, H * 2);
  // wolken
  for (let i = Math.floor((cam.x * .6 - 60) / 16); i < (cam.x * .6 + 90) / 16; i++) {
    const y = 9 + ruis(i) * 45; op(X(i * 16, .6), gy - y * S, () => { ov(0, 0, 3.4, .55, 'rgba(255,232,205,.75)'); ov(-.7, -.45, 1.5, .6, 'rgba(255,232,205,.75)'); ov(1, -.3, 1.2, .45, 'rgba(255,232,205,.75)'); }, S * (.6 + ruis(i + 3) * .7));
  }
  // verre bomen
  const mid = grond + cam.y * S * .7; c.fillStyle = kl('bos'); c.fillRect(-20, mid - S * .5, W + 40, H);
  for (let i = Math.floor((cam.x * .5 + links - cam.x) / 7) - 1; i < (cam.x * .5 + rechts - cam.x) / 7 + 1; i++) {
    const g = gebiedOp(i * 14);                    // bomen op de achtergrond, per gebied
    if (g < 2 && ruis(i + 50) > .35) op(X(i * 7 + ruis(i) * 4, .5), mid - S * .4, () => g ? acacia('#2f5a38', '#3a6b40') : acacia('#a14f43', '#a85a3f'), S * (.35 + ruis(i + 20) * .25));
    if (g > 1 && ruis(i + 50) > .7) op(X(i * 7, .5), mid - S * .1, () => { vorm('M-1.1-.3H1.1L.8.1H-.8z', '#7a4a3c'); vorm('M0-2.6V-.4H1.1zM-.1-2.2V-.4H-.8z', '#fff3d9'); }, S * .7);
  }
  // grond
  GEBIEDEN.forEach((g, i) => {
    const a = i ? X(GEBIEDEN[i - 1].tot) : -20, b = Math.min(W + 20, X(g.tot)); if (b <= a || b < -20) return;
    const n = i ? S * .8 : 0;                      // schuine rand tussen twee gebieden
    for (const [kleur, y] of [[g.grond, 0], [g.grond2, 1.3]]) { c.fillStyle = kleur; c.beginPath(); c.moveTo(a, gy + y * S); c.lineTo(b + 1, gy + y * S); c.lineTo(b + 1, gy + H * 3); c.lineTo(a - n * 2, gy + H * 3); c.closePath(); c.fill(); }
  });
  for (let i = Math.floor((links - 6) / 9); i < (rechts + 6) / 9; i++) {
    const g = gebiedOp(i * 9), x = i * 9 + ruis(i + 4) * 4; if (x > 155 && x < 293 && g === 1) op(X(x), gy, () => oerboom(ruis(i)), S * (.8 + ruis(i + 2) * .4)); else if (g === 2 && x < 441 && ruis(i + 1) > .45) op(X(x), gy, palm, S * (.8 + ruis(i + 2) * .4));
  }
  for (let i = Math.floor(links / 1.7); i < rechts / 1.7; i++) {
    const v = ruis(i + 7); op(X(i * 1.7), gy + S * (.15 + v * 1.9), () => {
      const g = gebiedOp(Math.max(0, i * 1.7)), w = wind * .06;
      if (g === 3) lijn('M-.7 0Q-.35-.2 0 0Q.35.2.7 0', .07, GEBIEDEN[3].gras); else if (g < 2 || v > .75) lijn(`M-.2 0Q-.25-.3 ${-.4 + w}-.45M0 0L${w}-.6M.2 0Q.25-.3 ${.42 + w}-.5`, .06, GEBIEDEN[g].gras);
    }, S * (.6 + v * .6));
  }
  const zicht = b => b.x > links - 8 && b.x < rechts + 8;
  for (const b of dieren) if (b.soort === 'poel' && zicht(b)) op(X(b.x), gy, poel, S);
  // afstandsborden
  for (let m = Math.max(25, Math.floor(links / 25) * 25); m < rechts; m += 25) op(X(m), gy, () => {
    lijn('M0 0V-1.5', .14, '#6a4636'); c.fillStyle = '#fff3d9'; c.fillRect(-.75, -2.1, 1.5, .85);
    c.fillStyle = '#3b1f33'; c.textAlign = 'center'; c.font = '.6px "Lilita One",sans-serif'; c.fillText(m, 0, -1.45);
  }, S);
  if (record) op(X(record), gy, () => { lijn('M0 0V-3', .12, '#3b1f33'); vorm('M0-3L1.6-2.55L0-2.1z', '#d8382f'); }, S);
  for (const b of dieren) if (b.soort !== 'poel' && zicht(b)) op(X(b.x), gy, () => TEKEN[b.soort](b), S);
  // startplek: grote boom + olifant
  if (links < 6) op(X(0), gy, () => {
    ov(-6.3, .05, 1.6, .16, '#a9642f');
    vorm('M-7.2.1C-6.5-2-6.9-5-7.4-8.5L-6.3-8.5C-6-7-5.7-6-5.6-4.5C-5.6-2.5-5.7-1-5 .1z', '#6a3f3a');
    vorm('M-6.4-6.2C-4-7.2-2-7.4.9-7.15L.95-6.95C-2-7-4-6.6-6-5z', '#6a3f3a');
    lijn('M-6.7-7C-7.6-8-8.6-8.4-9.5-8.7', .4, '#6a3f3a');
    ov(-8.5, -9, 3, .8, '#5d6b2e'); ov(-4, -9.1, 3.6, .8, '#5d6b2e'); ov(-6, -9.8, 3.8, .9, '#5d6b2e'); ov(-1.2, -8.1, 1.9, .42, '#5d6b2e');
    ov(-3.4, -9.45, 2.4, .32, '#8d9a3f'); ov(-5.4, -10.3, 2.6, .35, '#8d9a3f'); ov(-.9, -8.3, 1.2, .16, '#8d9a3f');
    olifant();
  }, S);
  // de luiaard
  if (L.y > .5) ov(X(L.x), gy + S * .12, S * Math.max(.2, .7 - L.y * .012), S * .1, 'rgba(90,40,30,.3)');
  op(X(L.x), gy - L.y * S, () => {
    if (fase === 'klaar') { if (!rustig) { c.translate(0, -.95); c.rotate(Math.sin(tijd * 1.4) * .05); c.translate(0, .95); } luiaard('hangt'); }
    else { c.rotate(-L.draai); luiaard(fase === 'valt' ? 'valt' : fase === 'vliegt' && !rit ? 'bol' : 'ligt'); }
  }, S * (fase === 'vliegt' ? 1 / Math.sqrt(cam.zoom) : 1));
  for (const s of stof) { c.globalAlpha = 1 - s.t / .8; ov(X(s.x), gy - Math.max(0, s.y) * S, s.r * S, s.r * S, s.kleur); } c.globalAlpha = 1;
  c.restore();
}

/* ============================================================
   6. DE LUS: rekenen, camera volgen, tekenen
   ============================================================ */
function maat() {
  const d = Math.min(2, devicePixelRatio || 1); W = doek.clientWidth; H = doek.clientHeight;
  doek.width = W * d; doek.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
}
let vorige = 0, rest = 0;
function lus(nu) {
  rest += Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu;
  while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  if (fase === 'vliegt' || fase === 'gedaan') {
    cam.x = Math.max(0, L.x);
    cam.zoom += (Math.max(.42, 1 / (1 + Math.max(0, L.y - 3) / 28)) - cam.zoom) * .08;
    const zicht = H * .4 / (Math.min(H / 11.4, W / 8.6) * cam.zoom);     // hoeveel meter boven de grond in beeld past
    cam.y += (Math.max(0, L.y - zicht) - cam.y) * .25;
  }
  $('afstand').textContent = Math.max(0, Math.round(L.x)) + ' m';
  teken(); requestAnimationFrame(lus);
}
new ResizeObserver(maat).observe(doek); maat(); nieuwLandschap(); toonWorpen(); zetTeksten();

/* ============================================================
   7. BEDIENING
   ============================================================ */
$('spel').addEventListener('pointerdown', e => { if (e.button === 0 && !e.target.closest('#knoppen')) actie(); });
$('knop').addEventListener('click', e => { if (e.detail === 0) actie(); });      // voor schermlezers
$('knoppen').addEventListener('click', e => { if (e.detail) document.activeElement.blur(); });   // na een klik werkt de spatiebalk weer voor het spel
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !document.activeElement.closest('#knoppen')) { e.preventDefault(); if (!e.repeat) actie(); } });
$('geluid').addEventListener('click', () => { geluid = !geluid; zetTeksten(); });
$('taal').addEventListener('click', () => { taal = taal === 'nl' ? 'en' : 'nl'; bewaar('arcade-taal', taal); zetTeksten(); });
requestAnimationFrame(lus);
