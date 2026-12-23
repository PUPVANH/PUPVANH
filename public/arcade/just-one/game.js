// Eentje maar — gewone JavaScript, geen bouwstap.
// Instellingen en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  pauze: 3,            // hoe lang je stopt aan een kerstmarkt (seconden)
  thuis: 1600,         // hoe ver je huis is (meter)
  markt: 200,          // om de hoeveel meter er een kerstmarkt staat
  snelheid: 15,        // meter per seconde
  // Wat elk shotje erger maakt:
  trager: 0.08,        // zoveel seconden later reageert het stuur
  zwalpen: 0.33,       // hoe hard de auto vanzelf uitwijkt
  sneller: 0.8         // je merkt niet dat je harder rijdt (meter per seconde)
};
const TEKST = {
  nl: {
    naam: "Eentje maar", aan: "Geluid aan", uit: "Geluid uit", nog: "Nog ", sante: "Santé!",
    start: "Rij naar huis", uitleg: "Stuur met links en rechts op het scherm, of met de pijltjes. Onderweg kom je wat kerstmarkten tegen.", begin: "Vertrek",
    opnieuw: "Opnieuw",
    markt: ["Eentje maar", "Nog eentje tegen de kou", "Van één been kan je niet lopen", "Ze kennen je hier al", "Het is toch maar tien minuten", "Je voelt je prima", "Welke rijstrook was het weer?"],
    marktUitleg: ["Een shotje jenever, voor de gezelligheid. Je voelt er niets van.", "Je voelt je nog altijd prima. Je stuur denkt daar anders over.", "Je denkt dat je goed rijdt. Dat denkt iedereen na drie shotjes.", "Je vrienden lachen. Niemand vraagt naar je sleutels.", "Je hebt die weg al honderd keer gereden. Nog nooit zo.", "Je ziet alles dubbel, maar je voelt je prima.", "Dit gaat niet meer goed komen."],
    crash: "Het ging mis", crashUitleg: g => (g ? `Na ${g === 1 ? 'één shotje' : g + ' shotjes'} reageerde je stuur ${(g * INSTELLINGEN.trager).toFixed(2).replace('.', ',')} seconden later. ` : "Zelfs nuchter vraagt dit al je aandacht. ") + "In het echt is er geen knop Opnieuw. Drink je, laat dan je auto staan.",
    geluk: "Je bent thuis. Puur geluk.", gelukUitleg: "Je weet niet meer hoe. Iedereen die je tegenkwam, had ook geluk. In het echt loopt het niet altijd zo af. Drink je, laat dan je auto staan."
  },
  en: {
    naam: "Just the one", aan: "Sound on", uit: "Sound off", nog: "", sante: "Cheers!",
    start: "Drive home", uitleg: "Steer with the left and right side of the screen, or with the arrow keys. You will pass a few Christmas markets.", begin: "Set off",
    opnieuw: "Try again",
    markt: ["Just the one", "Another one for the cold", "One more for the road", "They know you here by now", "It's only ten minutes", "You feel fine", "Which lane was it again?"],
    marktUitleg: ["A shot of jenever, to be sociable. You don't feel a thing.", "You still feel fine. Your steering disagrees.", "You think you're driving well. Everyone thinks that after three.", "Your friends laugh. Nobody asks for your keys.", "You've driven this road a hundred times. Never like this.", "You're seeing double, but you feel fine.", "This is not going to end well."],
    crash: "It went wrong", crashUitleg: g => (g ? `After ${g === 1 ? 'one shot' : g + ' shots'} your steering reacted ${(g * INSTELLINGEN.trager).toFixed(2)} seconds later. ` : "Even sober, this takes all your attention. ") + "In real life there is no Try again button. If you drink, leave the car.",
    geluk: "You're home. Pure luck.", gelukUitleg: "You can't remember how. Everyone you passed was lucky too. It doesn't always end like this. If you drink, leave the car."
  }
};

/* ============================================================
   2. TOESTAND
   fase: start > rijdt > markt > rijdt ... > crash of geluk
   Aan een kerstmarkt stop je vanzelf, drink je een shotje en rij je verder.
   ============================================================ */
const I = INSTELLINGEN, $ = id => document.getElementById(id);
const doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en';
try { taal = localStorage.getItem('arcade-taal') || taal; } catch {}
let T = TEKST[taal], fase = 'start', tijd = 0, sinds = 0, geluid = true, W = 0, H = 0;
let auto = { z: 0, x: 1.3, vx: 0, v: 0, draai: 0 }, glazen = 0, dingen = [], tegen = [], volgendeTegen = 0;
let toetsen = { l: false, r: false }, wachtrij = [], beeld = 0;                 // beeld = hoe erg het zicht gestoord is

const bewaar = (sleutel, waarde) => { try { localStorage.setItem(sleutel, waarde); } catch {} };
function zetTeksten() {
  T = TEKST[taal]; document.documentElement.lang = taal;
  $('naam').textContent = T.naam; $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('geluid').textContent = geluid ? T.aan : T.uit;
  $('glazen').innerHTML = '<i></i>'.repeat(glazen);
  const kaart = fase !== 'rijdt' && !(fase === 'crash' && sinds < 1.6), m = Math.min(glazen, T.markt.length) - 1;
  $('kaart').hidden = !kaart; $('knop').className = kaart && fase !== 'markt' ? '' : 'weg';
  $('kaart').className = fase === 'crash' ? 'ernstig' : '';
  if (!kaart) return;
  $('titel').textContent = { start: T.start, markt: T.markt[m], crash: T.crash, geluk: T.geluk }[fase];
  $('tekst').textContent = { start: T.uitleg, markt: T.marktUitleg[m], crash: T.crashUitleg(glazen), geluk: T.gelukUitleg }[fase];
  $('knop').textContent = fase === 'start' ? T.begin : T.opnieuw;
}
let roepTijd;
function roep(t) { $('roep').textContent = t; $('roep').classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => $('roep').classList.remove('toon'), 1100); }
function naar(f) { fase = f; sinds = 0; toetsen = { l: false, r: false }; zetTeksten(); }

function begin() {
  auto = { z: 0, x: 1.3, vx: 0, v: 0, draai: 0 }; glazen = 0; beeld = 0; tegen = []; volgendeTegen = 60; wachtrij = []; dingen = [];
  // hindernissen op jouw rijstrook, nooit vlak voor of na een kerstmarkt
  for (let z = 70; z < I.thuis - 30; z += 34 + Math.random() * 26) { const m = z % I.markt; if (m > 45 && m < I.markt - 28) dingen.push({ z, x: 1.3 + (Math.random() - .5) * .5, soort: Math.random() < .5 ? 'pakjes' : 'sneeuwman' }); }
  naar('rijdt');
}
function knop() {
  if (sinds < .4) return;
  if (fase !== 'rijdt' && fase !== 'markt') begin();
}

/* ============================================================
   3. RIJDEN
   ============================================================ */
// De weg slingert: midden(z) = hoever de weg op afstand z naar links of rechts ligt
const midden = z => z < 0 ? 0 : 13 * Math.sin(z / 46) * Math.min(1, z / 80) + 7 * Math.sin(z / 27 + 1) * Math.min(1, z / 80);
const helling = z => (midden(z + 1) - midden(z - 1)) / 2, bocht = z => midden(z + 1) - 2 * midden(z) + midden(z - 1);
const volgendeMarkt = () => (glazen + 1) * I.markt;

function stap(dt) {
  tijd += dt; sinds += dt;
  beeld += ((fase === 'rijdt' || fase === 'markt' ? glazen : 0) - beeld) * Math.min(1, dt * 1.5);
  if (fase === 'crash' && sinds >= 1.6 && $('kaart').hidden) zetTeksten();
  if (fase === 'markt' && sinds > I.pauze) { auto.v = 4; wachtrij = []; naar('rijdt'); }
  if (fase !== 'rijdt') { auto.v *= 1 - Math.min(1, dt * 5); return; }

  // sturen: hoe meer glaasjes, hoe later je bedoeling bij de wielen aankomt
  wachtrij.push({ t: tijd, s: (toetsen.r ? 1 : 0) - (toetsen.l ? 1 : 0) });
  let stuur = 0; while (wachtrij.length && wachtrij[0].t <= tijd - glazen * I.trager) { stuur = wachtrij[0].s; if (wachtrij.length > 1 && wachtrij[1].t <= tijd - glazen * I.trager) wachtrij.shift(); else break; }
  const grip = Math.max(2.2, 8 - glazen * .95), topsnelheid = I.snelheid + glazen * I.sneller;
  auto.v += (topsnelheid - auto.v) * dt * 1.2;
  auto.vx += (stuur * 4.6 - auto.vx) * Math.min(1, dt * grip);
  const zwalp = glazen * I.zwalpen * (Math.sin(tijd * 1.3) + .6 * Math.sin(tijd * 2.3 + 1)), duw = -bocht(auto.z) * auto.v ** 2 * .55;
  auto.x += (auto.vx + zwalp + duw) * dt; auto.z += auto.v * dt;
  auto.draai += ((auto.vx + zwalp) * .05 - auto.draai) * dt * 8;

  // tegenliggers, nooit samen met een hindernis op jouw strook
  if (auto.z > volgendeTegen) {
    const treffen = auto.z + 95 * auto.v / (auto.v + 11), m = treffen % I.markt;
    if (m > 25 && m < I.markt - 15 && !dingen.some(d => Math.abs(d.z - treffen) < 17)) { tegen.push({ z: auto.z + 95, x: -1.3, k: Math.floor(Math.random() * 4) }); volgendeTegen = auto.z + 26 + Math.random() * 30; } else volgendeTegen = auto.z + 4;
  }
  for (const t of tegen) t.z -= 11 * dt; tegen = tegen.filter(t => t.z > auto.z - 8);

  if (Math.abs(auto.x) > 3.2 || [...dingen, ...tegen].some(d => d.z - auto.z < 1.6 && d.z - auto.z > -1 && Math.abs(d.x - auto.x) < 1.12)) return botsing();
  if (auto.z >= I.thuis) return naar('geluk');
  if (auto.z >= volgendeMarkt() - 6) { glazen++; auto.vx = 0; auto.x = Math.max(-2, Math.min(2.2, auto.x)); naar('markt'); roep(T.sante); [659, 784, 988].forEach((f, i) => setTimeout(() => piep(f, f, .25), i * 90)); }
}
function botsing() { auto.v = 0; naar('crash'); piep(160, 30, .5, 'sawtooth'); piep(900, 60, .25, 'square'); }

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
   5. TEKENEN: 1 eenheid = 1 meter, verder weg = kleiner en hoger
   ============================================================ */
const ov = (x, y, rx, ry, kleur, r = 0) => { c.fillStyle = kleur; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); };
const vorm = (d, kleur) => { c.fillStyle = kleur; c.fill(new Path2D(d)); };
const lijn = (d, dik, kleur) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const vlak = (x, y, b, h, k) => { c.fillStyle = k; c.fillRect(x, y, b, h); };
const op = (x, y, f, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
const ruis = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const LICHT = ['#ff6a5a', '#ffd97e', '#7fe0c0', '#8fc7ff'];

const HOR = .34, VOET = .76;
const S = dz => 1 / (1 + dz / 6), eenheid = () => Math.min(W / 6.6, H * .125);
const yBij = dz => H * (HOR + (VOET - HOR) * S(dz));
let kijk = 1;                                           // camera volgt de auto een beetje
const xBij = (x, dz) => W / 2 + (x - kijk + midden(auto.z + dz) - midden(auto.z) - helling(auto.z) * dz) * eenheid() * S(dz);

function eigenAuto(rem) {                               // rood wagentje met een rendier aan het stuur
  ov(0, .02, .95, .14, 'rgba(10,15,40,.4)');
  for (const s of [-1, 1]) vorm(`M${s * .72 - .17}-.35h.34V.02h-.34z`, '#1a1a2a');
  vorm('M-.88-.2V-.72Q-.86-.92-.62-.95L-.48-1.42Q-.44-1.55-.3-1.55H.3Q.44-1.55.48-1.42L.62-.95Q.86-.92.88-.72V-.2z', '#d8382f');
  vorm('M-.5-.98L-.39-1.4H.39L.5-.98z', '#2a3560');
  ov(-.02, -1.12, .17, .17, '#8a6248'); lijn('M-.1-1.26C-.14-1.4-.24-1.4-.26-1.52M.06-1.26C.1-1.4.2-1.4.22-1.52', .045, '#e9c39a');
  vlak(-.88, -.42, 1.76, .1, '#a82a2a'); vlak(-.24, -.66, .48, .16, '#fff3d9');
  for (const s of [-1, 1]) { ov(s * .68, -.62, .13, .11, rem ? '#ff8a7a' : '#a01c1c'); if (rem) ov(s * .68, -.62, .24, .2, 'rgba(255,90,80,.35)'); }
  // kerstboom op het dak
  lijn('M-.75-1.68H.7', .1, '#6a4636'); vorm('M-.6-1.62L.72-1.98L.78-1.5z', '#2f7d5b'); vorm('M-.3-1.62L.85-2.06L.88-1.44z', '#3f9a6e');
}
function tegenligger(k) {
  ov(0, .02, .95, .14, 'rgba(10,15,40,.4)'); for (const s of [-1, 1]) vorm(`M${s * .72 - .17}-.35h.34V.02h-.34z`, '#1a1a2a');
  vorm('M-.88-.2V-.68Q-.86-.88-.62-.92L-.5-1.38Q-.46-1.5-.3-1.5H.3Q.46-1.5.5-1.38L.62-.92Q.86-.88.88-.68V-.2z', ['#3f8fb3', '#efb95c', '#7a5aa8', '#5d8f6a'][k]);
  vorm('M-.52-.94L-.4-1.36H.4L.52-.94z', '#1f2a50'); vlak(-.4, -.5, .8, .14, '#1a1a2a');
  for (const s of [-1, 1]) { ov(s * .62, -.62, .42, .36, 'rgba(255,240,190,.28)'); ov(s * .62, -.62, .15, .14, '#fff8dc'); }
}
function pakjes() {
  ov(0, .02, .8, .12, 'rgba(10,15,40,.35)'); vlak(-.7, -.6, .75, .6, '#2f7d5b'); vlak(-.38, -.6, .12, .6, '#ffd97e'); vlak(.05, -.45, .6, .45, '#d8382f'); vlak(.3, -.45, .1, .45, '#fff3d9');
  vlak(-.3, -1, .55, .4, '#8fc7ff'); vlak(-.07, -1, .1, .4, '#fff'); lijn('M-.02-1C-.2-1.2-.3-1.05-.02-1C.2-1.2.3-1.05-.02-1', .06, '#fff');
}
function sneeuwman() {
  ov(0, .02, .7, .12, 'rgba(10,15,40,.35)'); ov(0, -.45, .55, .5, '#eaf2ff'); ov(.12, -.4, .4, .38, '#cfdcf2'); ov(0, -1.12, .38, .36, '#f6faff');
  lijn('M-.45-.65L-.85-.95M.45-.65L.85-.9', .06, '#6a4636'); vorm('M0-1.12L.32-1.03L0-1z', '#f28a3f'); ov(-.12, -1.2, .04, .05, '#1a1a2a'); ov(.12, -1.2, .04, .05, '#1a1a2a'); vlak(-.36, -.88, .72, .13, '#d8382f'); vlak(-.3, -1.46, .6, .08, '#1a1a2a'); vlak(-.2, -1.8, .4, .36, '#1a1a2a');
}
function den(n) {
  vlak(-.12, -.5, .24, .5, '#4a3340'); for (const [y, b] of [[-.4, 1.1], [-1.2, .9], [-1.95, .65]]) { vorm(`M${-b} ${y}Q0 ${y + .25} ${b} ${y}L0 ${y - 1.45}z`, '#24584f'); vorm(`M${-b * .55} ${y - .62}Q0 ${y - .4} ${b * .55} ${y - .62}L0 ${y - 1.45}z`, '#dfe9fb'); }
}
function huis(n) {
  const k = ['#8a4a55', '#6d5a8a', '#94624a'][Math.floor(ruis(n) * 3)]; vlak(-1.7, -2.4, 3.4, 2.4, k); vorm('M-2-2.3L0-4.1L2-2.3z', '#dfe9fb'); vlak(-1.15, -1.8, .8, .8, '#ffd97e'); vlak(.35, -1.8, .8, .8, '#ffd97e'); vlak(-.3, -1.1, .6, 1.1, '#3b2a45');
  for (let i = 0; i < 9; i++) ov(-1.8 + i * .45, -2.2 + Math.sin(i * 1.6) * .07, .08, .08, LICHT[(i + Math.floor(tijd * 2)) % 4]);
}
function markt() {                                      // kraam met een nijlpaard dat jenever inschenkt
  vlak(-2, -1.3, 4, 1.3, '#7d4531'); for (let i = 0; i < 6; i++) vlak(-1.9 + i * .66, -1.2, .06, 1.2, '#5f3226'); vlak(-2.15, -1.45, 4.3, .2, '#c98a55');
  vlak(-1.9, -3.1, .14, 1.7, '#5f3226'); vlak(1.76, -3.1, .14, 1.7, '#5f3226'); vlak(-1.8, -3, 3.6, 1.55, '#3b2a45');
  ov(0, -1.75, .62, .5, '#9a6d86'); ov(0, -2.2, .5, .42, '#9a6d86'); ov(0, -2.02, .42, .26, '#b88ba0'); ov(-.17, -2.36, .06, .07, '#3b1f33'); ov(.17, -2.36, .06, .07, '#3b1f33'); ov(-.4, -2.52, .12, .13, '#74506a'); ov(.4, -2.52, .12, .13, '#74506a'); lijn('M-.2-1.95Q0-1.83.2-1.95', .05, '#74506a'); vorm('M-.42-2.55L.05-3.05L.42-2.55z', '#d8382f'); ov(.05, -3.02, .09, .09, '#fff'); vlak(-.45, -2.6, .9, .12, '#fff');
  for (const x of [-1.45, -1.15, 1.1, 1.4]) { vlak(x - .1, -2, .2, .55, '#cfe6ea'); vlak(x - .04, -2.2, .08, .22, '#cfe6ea'); vlak(x - .1, -1.85, .2, .2, '#fff3d9'); }
  for (let i = 0; i < 6; i++) { vorm(`M${-2.3 + i * .767}-3.1h.767v.35q-.38.3-.767 0z`, i % 2 ? '#fff3d9' : '#d8382f'); } vorm('M-2.3-3.05L-1.9-3.75H1.9L2.3-3.05z', '#dfe9fb');
  for (let i = 0; i < 11; i++) ov(-2.2 + i * .44, -3.85 + Math.abs(i - 5) * .03, .09, .09, LICHT[(i + Math.floor(tijd * 3)) % 4]);
}

function teken() {
  const U = eenheid(), hor = H * HOR, crash = fase === 'crash';
  kijk += (auto.x * .55 + .3 - kijk) * .1;
  c.save();
  if (beeld > .3 && !rustig) { c.translate(W / 2, H * .6); c.rotate(Math.sin(tijd * .9) * .008 * beeld); c.scale(1 + beeld * .006, 1 + beeld * .006); c.translate(-W / 2, -H * .6); }
  // lucht, maan en heuvels
  const g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, '#151a3a'); g.addColorStop(1, '#4a4a86'); c.fillStyle = g; c.fillRect(-40, -40, W + 80, hor + 60);
  for (let i = 0; i < 60; i++) ov(ruis(i) * W, ruis(i + 80) * hor * .85, .8 + ruis(i + 9), .8 + ruis(i + 9), '#cdd6f5');
  ov(W * .72, hor * .42, U * .42, U * .42, '#fff0be'); ov(W * .72 - U * .12, hor * .42 - U * .06, U * .08, U * .08, '#e6d19a');
  const sch = -helling(auto.z) * U * .8; c.fillStyle = '#35396e'; c.beginPath(); c.moveTo(-40, hor + 5); for (let i = -1; i <= 13; i++) c.lineTo(i * W / 12 + sch * .4, hor - U * (.25 + ruis(i + 40) * .75)); c.lineTo(W + 40, hor + 5); c.fill();
  // sneeuw en weg, van ver naar dichtbij
  vlak(-40, hor, W + 80, H, '#c3d0ec');
  const strook = (a, b, dz1, dz2, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(xBij(a, dz1), yBij(dz1)); c.lineTo(xBij(b, dz1), yBij(dz1)); c.lineTo(xBij(b, dz2), yBij(dz2) + 2); c.lineTo(xBij(a, dz2), yBij(dz2) + 2); c.fill(); };
  const eerste = Math.floor(auto.z / 3) * 3 - auto.z;
  for (let dz = eerste + 120; dz > -6.5; dz -= 3) { const n = Math.round((auto.z + dz) / 3), d2 = Math.max(-3.8, dz), d1 = dz + 3; if (d1 <= d2) continue;
    if (n % 4 < 2) strook(-40, 40, d1, d2, '#ccd8f1'); strook(-3.3, 3.3, d1, d2, '#e6eefb'); strook(-2.75, 2.75, d1, d2, n % 2 ? '#4a4d6e' : '#474a6a'); if (n % 3 === 0) strook(-.07, .07, d1, d2, '#fff3d9'); }
  // alles langs en op de weg, verste eerst
  const lijst = [];
  for (let n = Math.floor((auto.z - 3) / 9); n < (auto.z + 115) / 9; n++) for (const s of [-1, 1]) { const z = n * 9 + ruis(n * 2 + s) * 4, m = z % I.markt, r = ruis(n * 3 + s); if (s > 0 && (m > I.markt - 9 || m < 9)) continue; lijst.push({ z, x: s * (4.6 + r * 2.6 + (r > .72 ? 1.4 : 0)), f: r > .72 ? () => huis(n) : () => den(n), s: r > .72 ? 1.15 : .9 + r }); }
  for (let m = 1; m * I.markt < I.thuis; m++) lijst.push({ z: m * I.markt, x: 5.1, f: markt, s: 1.05 });
  lijst.push({ z: I.thuis + 3, x: 5.6, f: () => huis(3), s: 1.5 });
  for (const d of dingen) lijst.push({ z: d.z, x: d.x, f: d.soort === 'pakjes' ? pakjes : sneeuwman, s: 1 });
  for (const t of tegen) lijst.push({ z: t.z, x: t.x, f: () => tegenligger(t.k), s: 1.12 });
  lijst.push({ z: auto.z, x: auto.x, f: () => { c.rotate(auto.draai + (crash ? .22 : 0)); eigenAuto(fase !== 'rijdt'); }, s: 1.12 });
  for (const o of lijst.sort((a, b) => b.z - a.z)) { const dz = o.z - auto.z; if (dz < -3.5 || dz > 115) continue; op(xBij(o.x, dz), yBij(dz), o.f, U * S(dz) * o.s); }
  c.restore();
  // sneeuwvlokken
  for (let i = 0; i < 70; i++) { const d = .4 + ruis(i + 7), y = ((ruis(i) + (rustig ? 0 : tijd * .12 * d)) % 1) * H, x = ((ruis(i + 30) + Math.sin(tijd * .5 + i) * .02) % 1) * W; ov(x, y, 1.2 + d * 1.6, 1.2 + d * 1.6, 'rgba(255,255,255,.75)'); }
  // wat drank met je zicht doet: dubbel zien en een steeds smaller beeld
  if (beeld > .4) {
    const q = Math.min(.5, beeld * .09), dx = beeld * U * .075 * (rustig ? 1 : 1 + .5 * Math.sin(tijd * 1.7)), d = doek.width / W;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = q; c.drawImage(doek, dx * d, beeld * d * 1.2); c.restore();
    const v = c.createRadialGradient(W / 2, H * .62, Math.max(W, H) * Math.max(.16, .55 - beeld * .055), W / 2, H * .62, Math.max(W, H) * .8); v.addColorStop(0, 'rgba(12,10,30,0)'); v.addColorStop(1, `rgba(12,10,30,${Math.min(.95, beeld * .17)})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  if (fase === 'markt') {                               // het shotje gaat van de kraam naar het rendier en wordt gekanteld
    const t = Math.min(1, Math.max(0, (sinds - .25) / .8)), e = t * t * (3 - 2 * t), leeg = Math.min(1, Math.max(0, (sinds - 1.15) / .45)), sx = xBij(4.2, 6), sy = yBij(6) - U * .85, ax = xBij(auto.x, 0) - U * .1, ay = yBij(0) - U * 1.75;
    op(sx + (ax - sx) * e, sy + (ay - sy) * e - Math.sin(e * 3.14) * U * .5, () => { c.rotate(-leeg * 1.5);
      vorm('M-.2-.52H.2L.14 0H-.14z', 'rgba(235,247,252,.92)'); if (leeg < 1) { const h = .33 * (1 - leeg); vorm(`M${-.145 - h * .1} ${-.09 - h}H${.145 + h * .1}L.135-.09H-.135z`, '#8fd0d6'); } vlak(-.14, -.08, .28, .08, '#cfe0ea'); lijn('M-.13-.45L-.1-.14', .035, '#fff'); }, U * .85);
  }
  // na de klap: stil en donker, met een blauw zwaailicht
  if (crash) { vlak(0, 0, W, H, `rgba(8,10,28,${Math.min(.72, sinds * .6)})`); if (sinds > .9) { const f = rustig ? .5 : (Math.sin(tijd * 4) + 1) / 2, b = c.createRadialGradient(W * (.5 + f * .1), hor, 0, W / 2, hor, Math.max(W, H) * .7); b.addColorStop(0, `rgba(70,120,255,${.18 + f * .22})`); b.addColorStop(1, 'rgba(70,120,255,0)'); c.fillStyle = b; c.fillRect(0, 0, W, H); } }
}
/* ============================================================
   6. DE LUS EN DE BEDIENING
   ============================================================ */
function maat() { const d = Math.min(2, devicePixelRatio || 1); W = doek.clientWidth; H = doek.clientHeight; doek.width = W * d; doek.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
let vorige = 0, rest = 0;
function lus(nu) {
  rest += Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu;
  while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  $('punten').textContent = T.nog + Math.max(0, Math.round((I.thuis - auto.z) / 10) * 10) + '\u00a0m' + (taal === 'en' ? ' to go' : '');
  teken(); requestAnimationFrame(lus);
}
new ResizeObserver(maat).observe(doek); maat(); zetTeksten();
const vingers = new Map();                             // welke vinger drukt links of rechts
const uitVingers = () => { toetsen.l = [...vingers.values()].includes('l'); toetsen.r = [...vingers.values()].includes('r'); };
$('spel').addEventListener('pointerdown', e => { if (fase === 'rijdt' && !e.target.closest('button,a')) { vingers.set(e.pointerId, e.clientX < W / 2 ? 'l' : 'r'); uitVingers(); } });
$('spel').addEventListener('pointermove', e => { if (vingers.has(e.pointerId)) { vingers.set(e.pointerId, e.clientX < W / 2 ? 'l' : 'r'); uitVingers(); } });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { if (vingers.delete(e.pointerId)) uitVingers(); });
addEventListener('blur', () => { vingers.clear(); toetsen = { l: false, r: false }; });
$('spel').addEventListener('contextmenu', e => e.preventDefault());
const kant = k => ({ ArrowLeft: 'l', a: 'l', q: 'l', ArrowRight: 'r', d: 'r' })[k];
addEventListener('keydown', e => { if (kant(e.key)) { toetsen[kant(e.key)] = true; e.preventDefault(); } else if ((e.key === ' ' || e.key === 'Enter') && document.activeElement === document.body) { e.preventDefault(); if (!e.repeat && fase !== 'markt') knop(); } });
addEventListener('keyup', e => { if (kant(e.key)) toetsen[kant(e.key)] = false; });
$('knop').onclick = () => { knop(); document.activeElement.blur(); };
$('geluid').onclick = () => { geluid = !geluid; zetTeksten(); document.activeElement.blur(); };
$('taal').onclick = () => { taal = taal === 'nl' ? 'en' : 'nl'; bewaar('arcade-taal', taal); zetTeksten(); document.activeElement.blur(); };
requestAnimationFrame(lus);
