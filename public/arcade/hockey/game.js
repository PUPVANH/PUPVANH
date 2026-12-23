// Vijverhockey — gewone JavaScript, geen bouwstap.
// Instellingen, tegenstanders en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  speeltijd: 45,       // hoe lang een match duurt (seconden)
  breed: 11,           // breedte van de vijver
  lang: 18,            // lengte van de vijver
  doel: 4.5,           // hoe breed het doel is
  hoek: 2.6,           // hoe rond de hoeken zijn (hoger = de puck komt er vlotter uit)
  sterker: 0.3,        // na de octopus komen ze allemaal terug, elke reeks minstens zoveel sterker (0.3 = 30%)
  glijden: 0.16,       // hoe snel de puck vertraagt (lager = gladder ijs)
  maxPuck: 32,         // topsnelheid van de puck
  maxSlag: 42          // hoe snel jouw dier je vinger kan volgen
};
// De tegenstanders, van makkelijk naar moeilijk.
// snel = hoe vlug hij beweegt, traag = zoveel seconden later ziet hij de puck, slordig = hoe ver hij ernaast mikt, durf = hoe graag hij aanvalt (0 tot 1), groot = straal
const TEGENSTANDERS = [
  { soort: 'nijlpaard',   snel: 6,  traag: .42, slordig: 1.3, durf: .4,  groot: 1.05 },
  { soort: 'giraf',       snel: 8,  traag: .34, slordig: 1.1, durf: .55, groot: .85 },
  { soort: 'struisvogel', snel: 13, traag: .28, slordig: 1,   durf: .95, groot: .8 },
  { soort: 'olifant',     snel: 11, traag: .27, slordig: .9,  durf: .7,  groot: 1.05 },
  { soort: 'octopus',     snel: 15, traag: .21, slordig: .65, durf: .85, groot: .95 }
];
const TEKST = {
  nl: {
    naam: "Vijverhockey", aan: "Geluid aan", uit: "Geluid uit", goal: "Goal!", tegen: "Tegengoal!", start: "Wie durft op het ijs?",
    uitleg: "Sleep je dier over je eigen helft en sla de puck in het doel. Wie na " + INSTELLINGEN.speeltijd + " seconden het meest scoorde, wint. Win je, dan wordt de volgende sterker.",
    een: "1 speler", twee: "2 spelers", verder: "Volgende", opnieuw: "Revanche", nogeens: "Nog eens", menu: "Menu",
    gewonnen: "Gewonnen!", verloren: " wint", nu: "Nu tegen: ", kampioen: "Kampioen van de vijver", kampioenTekst: "Je versloeg ze allemaal. Ze komen terug, en ze hebben geoefend.", goud: "Gouden goal!", niveau: "Niveau ",
    verlorenTekst: "Nog eens proberen? Je begint niet opnieuw van nul.", onder: "Onderaan wint", boven: "Bovenaan wint", tweeTekst: "Wissel eens van kant.",
    nijlpaard: "Nijlpaard", giraf: "Giraf", struisvogel: "Struisvogel", olifant: "Olifant", octopus: "Octopus"
  },
  en: {
    naam: "Pond hockey", aan: "Sound on", uit: "Sound off", goal: "Goal!", tegen: "They scored!", start: "Who dares on the ice?",
    uitleg: "Drag your animal around your own half and knock the puck into the goal. Most goals after " + INSTELLINGEN.speeltijd + " seconds wins. Every win brings a tougher opponent.",
    een: "1 player", twee: "2 players", verder: "Next", opnieuw: "Rematch", nogeens: "Again", menu: "Menu",
    gewonnen: "You win!", verloren: " wins", nu: "Up next: ", kampioen: "Champion of the pond", kampioenTekst: "You beat them all. They'll be back, and they've been practising.", goud: "Golden goal!", niveau: "Level ",
    verlorenTekst: "Try again? You don't have to start from zero.", onder: "Bottom wins", boven: "Top wins", tweeTekst: "Try swapping sides.",
    nijlpaard: "Hippo", giraf: "Giraffe", struisvogel: "Ostrich", olifant: "Elephant", octopus: "Octopus"
  }
};

/* ============================================================
   2. TOESTAND
   fase: menu > spel > goal > spel ... > einde
   Jij staat onderaan. Is het gelijk als de tijd om is, dan beslist een gouden goal
   en worden de doelen langzaam breder.
   ============================================================ */
const I = INSTELLINGEN, B = I.breed, L = I.lang, PR = .5, $ = id => document.getElementById(id);
const doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en', ronde = 0;
try { taal = localStorage.getItem('arcade-taal') || taal; ronde = +localStorage.getItem('hockey-ronde') || 0; } catch {}
let T = TEKST[taal], fase = 'menu', tijd = 0, sinds = 0, geluid = true, twee = false, winnaar = null, W = 0, H = 0;
// De tegenstander van deze ronde, sterker bij elke nieuwe reeks
function tegenstander() {
  const n = TEGENSTANDERS.length, i = ronde % n, reeks = Math.floor(ronde / n), t = TEGENSTANDERS[i];
  const k = 1 + reeks * I.sterker * (1 + 2.2 * (1 - i / (n - 1)));      // de eerste dieren leren het meest bij, zodat het nooit terug makkelijk wordt
  return { ...t, snel: t.snel * k, traag: t.traag / k, slordig: t.slordig / k, durf: Math.min(.95, t.durf + reeks * .25) };
}
let bot = tegenstander(), klok = I.speeltijd, verlenging = 0;
const doelBreed = () => Math.min(B - 2 * I.hoek, I.doel + verlenging * .12);
const speler = (y, soort, r) => ({ x: B / 2, y, vx: 0, vy: 0, doelX: B / 2, doelY: y, r, soort, punten: 0, blij: 0 });
let jij = speler(L - 2.5, 'luiaard', .9), hij = speler(2.5, bot.soort, bot.groot);
let puck = { x: B / 2, y: L / 2, vx: 0, vy: 0 }, spoor = [], vonken = [], schud = 0, stil = 0, ai = { fout: 0, t: 0, valtAan: false, hoek: B / 2 }, gezien = [];
const toetsen = {};

const bewaar = (sleutel, waarde) => { try { localStorage.setItem(sleutel, waarde); } catch {} };
function zetTeksten() {
  T = TEKST[taal]; document.documentElement.lang = taal;
  $('naam').textContent = T.naam; $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('geluid').textContent = geluid ? T.aan : T.uit;
  $('onder').hidden = fase !== 'menu' && fase !== 'einde';
  const gewonnen = winnaar === jij, laatste = ronde % TEGENSTANDERS.length === TEGENSTANDERS.length - 1, stand = jij.punten + ' - ' + hij.punten + '. ', wie = n => T[TEGENSTANDERS[n % TEGENSTANDERS.length].soort].toLowerCase();
  $('plek').textContent = twee && fase !== 'menu' ? T.twee : T.niveau + (ronde + 1) + ' · ' + T[bot.soort];
  if (fase === 'menu') { $('titel').textContent = T.start; $('tekst').textContent = T.uitleg + (ronde ? ' ' + T.nu + wie(ronde) + '.' : ''); $('knop').textContent = T.een; $('knop2').textContent = T.twee; return; }
  $('knop2').textContent = T.menu;
  if (twee) { $('titel').textContent = gewonnen ? T.onder : T.boven; $('tekst').textContent = stand + T.tweeTekst; $('knop').textContent = T.nogeens; }
  else if (gewonnen) { $('titel').textContent = laatste ? T.kampioen : T.gewonnen; $('tekst').textContent = stand + (laatste ? T.kampioenTekst : T.nu + wie(ronde + 1) + '.'); $('knop').textContent = T.verder; }
  else { $('titel').textContent = T[hij.soort] + T.verloren; $('tekst').textContent = stand + T.verlorenTekst; $('knop').textContent = T.opnieuw; }
}
let roepTijd;
function roep(t) { $('roep').textContent = t; $('roep').classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => $('roep').classList.remove('toon'), 900); }
function naar(f) { fase = f; sinds = 0; zetTeksten(); }

function begin(metTwee) {
  twee = metTwee; bot = tegenstander(); klok = I.speeltijd; verlenging = 0; const t = bot;
  jij = speler(L - 2.5, 'luiaard', .9); hij = twee ? speler(2.5, 'olifant', .9) : speler(2.5, t.soort, t.groot);
  winnaar = null; legPuck(0); naar('spel'); if (!twee) roep(T[t.soort]); piep(400, 600, .15);
}
function knop1() {
  if (sinds < .4) return;
  if (fase === 'einde' && !twee && winnaar === jij) { ronde++; bewaar('hockey-ronde', ronde); }
  begin(fase === 'einde' && twee);
}
function knop2() { if (sinds < .4) return; if (fase === 'menu') begin(true); else { if (!twee && winnaar === jij) { ronde++; bewaar('hockey-ronde', ronde); } bot = tegenstander(); hij = speler(2.5, bot.soort, bot.groot); jij = speler(L - 2.5, 'luiaard', .9); klok = I.speeltijd; verlenging = 0; twee = false; legPuck(0); naar('menu'); } }
function legPuck(kant) { puck = { x: B / 2, y: L / 2 + kant * 2, vx: 0, vy: 0 }; spoor = []; gezien = []; stil = 0; }

/* ============================================================
   3. NATUURKUNDE: 240 kleine stapjes per seconde
   ============================================================ */
function beweeg(s, max, dt, boven) {                 // dier naar zijn doel, maar altijd op zijn eigen helft
  const y1 = boven ? s.r : L / 2 + s.r, y2 = boven ? L / 2 - s.r : L - s.r;
  const tx = Math.max(s.r, Math.min(B - s.r, s.doelX)), ty = Math.max(y1, Math.min(y2, s.doelY));
  let dx = (tx - s.x) / dt, dy = (ty - s.y) / dt; const v = Math.hypot(dx, dy); if (v > max) { dx *= max / v; dy *= max / v; }
  s.vx += (dx - s.vx) * Math.min(1, dt * 60); s.vy += (dy - s.vy) * Math.min(1, dt * 60);
  s.x = Math.max(s.r, Math.min(B - s.r, s.x + s.vx * dt)); s.y = Math.max(y1, Math.min(y2, s.y + s.vy * dt)); s.blij = Math.max(0, s.blij - dt);
  const h = uitHoek(s.x, s.y, s.r); if (h) { s.x -= h.nx * h.te; s.y -= h.ny * h.te; }
}
// Ronde hoek: geeft terug hoe ver iets met straal r uit de bocht zit, en in welke richting
function uitHoek(x, y, r) {
  const R = I.hoek, mx = x < R ? R : x > B - R ? B - R : 0, my = y < R ? R : y > L - R ? L - R : 0; if (!mx || !my) return null;
  const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy); return d > R - r ? { nx: dx / d, ny: dy / d, te: d - (R - r) } : null;
}
function bots(s) {                                   // puck tegen een dier
  const dx = puck.x - s.x, dy = puck.y - s.y, d = Math.hypot(dx, dy) || .01, min = s.r + PR; if (d >= min) return;
  const nx = dx / d, ny = dy / d; puck.x = s.x + nx * min; puck.y = s.y + ny * min;
  const rel = (puck.vx - s.vx) * nx + (puck.vy - s.vy) * ny;
  if (rel < 0) { puck.vx -= 1.95 * rel * nx; puck.vy -= 1.95 * rel * ny; if (rel < -2) { const k = Math.min(1, -rel / 25); tik(700 + k * 500, .06); vonk(puck.x - nx * PR, puck.y - ny * PR, 3 + k * 8); schud = Math.max(schud, k * .5); } }
}
function natuur(dt) {
  beweeg(jij, I.maxSlag, dt, false); beweeg(hij, twee ? I.maxSlag : bot.snel, dt, true);
  puck.vx *= 1 - I.glijden * dt; puck.vy *= 1 - I.glijden * dt;
  const v = Math.hypot(puck.vx, puck.vy); if (v > I.maxPuck) { puck.vx *= I.maxPuck / v; puck.vy *= I.maxPuck / v; }
  puck.x += puck.vx * dt; puck.y += puck.vy * dt; bots(jij); bots(hij);
  const inDoel = Math.abs(puck.x - B / 2) < doelBreed() / 2 - PR * .4;
  if (puck.x < PR) { puck.x = PR; rand(puck.vx); puck.vx = Math.abs(puck.vx) * .88; } if (puck.x > B - PR) { puck.x = B - PR; rand(puck.vx); puck.vx = -Math.abs(puck.vx) * .88; }
  if (!inDoel) { if (puck.y < PR) { puck.y = PR; rand(puck.vy); puck.vy = Math.abs(puck.vy) * .88; } if (puck.y > L - PR) { puck.y = L - PR; rand(puck.vy); puck.vy = -Math.abs(puck.vy) * .88; } }
  const h = uitHoek(puck.x, puck.y, PR);
  if (h) { puck.x -= h.nx * h.te; puck.y -= h.ny * h.te; const v = puck.vx * h.nx + puck.vy * h.ny; if (v > 0) { rand(v); puck.vx -= 1.88 * v * h.nx; puck.vy -= 1.88 * v * h.ny; } }
  // ligt hij bijna stil tegen de rand, dan glijdt hij zachtjes naar binnen
  if (Math.hypot(puck.vx, puck.vy) < (inDoel ? .6 : 3)) { const m = 1.5; if (puck.x < m) puck.vx += 5 * dt; if (puck.x > B - m) puck.vx -= 5 * dt; if (puck.y < m) puck.vy += 5 * dt; if (puck.y > L - m) puck.vy -= 5 * dt; }
  // geklemd tussen dier en rand: het dier wijkt, niet de puck
  for (const s of [jij, hij]) { const dx = s.x - puck.x, dy = s.y - puck.y, d = Math.hypot(dx, dy) || .01, te = s.r + PR - d; if (te > .02) { s.x += dx / d * te; s.y += dy / d * te; } }
  if (puck.y < -PR * .6) goal(jij); else if (puck.y > L + PR * .6) goal(hij);
}
const rand = v => { if (Math.abs(v) > 2) { tik(320, .05); vonk(puck.x, puck.y, 3); } };
function goal(s) {
  s.punten++; s.blij = 1.6; schud = 1; for (let i = 0; i < 3; i++) vonk(puck.x, Math.max(.3, Math.min(L - .3, puck.y)), 16);
  roep(s === jij || twee ? T.goal : T.tegen); (s === jij || twee ? [523, 659, 784] : [330, 262]).forEach((f, i) => setTimeout(() => piep(f, f, .25), i * 110));
  if (klok <= 0) winnaar = s;                       // gouden goal
  puck.volgende = s === jij ? -1 : 1; naar('goal');
}

/* ============================================================
   4. DE TEGENSTANDER DENKT
   ============================================================ */
function denk(dt, s = hij, t = bot, puck = gezien[0]) {   // hij ziet de puck met wat vertraging
  ai.t -= dt; if (ai.t <= 0) { ai.t = .35 + Math.random() * .4; ai.fout = (Math.random() - .5) * 2 * t.slordig; ai.valtAan = Math.random() < t.durf; ai.hoek = B / 2 + (Math.random() < .5 ? -1 : 1) * doelBreed() * .33; }
  const opHelft = puck.y < L / 2 + .3, komt = puck.vy < -1;
  if (opHelft && puck.y < s.y - .1) {                // puck ligt achter hem: errond, niet in eigen doel tikken
    s.doelX = puck.x + (puck.x > B / 2 ? -1.6 : 1.6); s.doelY = puck.y - 1.2; if (Math.abs(s.x - puck.x) > 1.2) s.doelY = .9; return;
  }
  if (opHelft && (ai.valtAan || Math.abs(puck.vy) < 3) && Math.hypot(puck.vx, puck.vy) < 14) {   // aanvallen: door de puck heen richting jouw doel
    s.doelX = puck.x + ai.fout * .35 + (puck.x - ai.hoek) * .09; s.doelY = puck.y + .6; if (Math.abs(s.x - puck.x) > 1.3) s.doelY = puck.y - 1.4; return;
  }
  // verdedigen: voor het doel blijven en de baan van de puck volgen
  let x = puck.x; if (komt) { const tijdTot = (puck.y - 2) / -puck.vy; x = puck.x + puck.vx * Math.min(tijdTot, 1.2); x = ((x % (2 * B)) + 2 * B) % (2 * B); if (x > B) x = 2 * B - x; }
  s.doelX = B / 2 + (x + ai.fout - B / 2) * (komt ? .85 : .45); s.doelY = 1.9;
}

function stap(dt) {
  tijd += dt; sinds += dt; schud = Math.max(0, schud - dt * 3);
  for (const v of vonken) { v.t += dt; v.x += v.vx * dt; v.y += v.vy * dt; } vonken = vonken.filter(v => v.t < .6);
  if (fase === 'goal') { beweeg(jij, I.maxSlag, dt, false); beweeg(hij, 6, dt, true); puck.y += puck.vy * dt * .3; if (sinds > 1.2) { if (winnaar) naar('einde'); else { legPuck(puck.volgende); naar('spel'); } } return; }
  if (fase !== 'spel') { hij.doelX = B / 2 + Math.sin(tijd) * 2; hij.doelY = 2.5; beweeg(hij, 4, dt, true); return; }
  // toetsen: pijltjes voor onderaan, ZQSD of WASD voor bovenaan
  const v = 13 * dt; if (toetsen.ArrowLeft) jij.doelX = jij.x - v * 6; if (toetsen.ArrowRight) jij.doelX = jij.x + v * 6; if (toetsen.ArrowUp) jij.doelY = jij.y - v * 6; if (toetsen.ArrowDown) jij.doelY = jij.y + v * 6;
  if (twee) { if (toetsen.q || toetsen.a) hij.doelX = hij.x - v * 6; if (toetsen.d) hij.doelX = hij.x + v * 6; if (toetsen.z || toetsen.w) hij.doelY = hij.y - v * 6; if (toetsen.s) hij.doelY = hij.y + v * 6; } else { gezien.push({ ...puck }); while (gezien.length > 1 && gezien.length > bot.traag * 120) gezien.shift(); denk(dt); }
  for (let i = 0; i < 2 && fase === 'spel'; i++) natuur(dt / 2);
  if (fase !== 'spel') return;
  if (klok > 0) {
    const vorig = Math.ceil(klok); klok -= dt; if (Math.ceil(klok) < vorig && vorig <= 11 && vorig > 1) piep(880, 860, .06);
    if (klok <= 0) { klok = 0; piep(300, 200, .7, 'sawtooth', .07); if (jij.punten !== hij.punten) { winnaar = jij.punten > hij.punten ? jij : hij; winnaar.blij = 2; return naar('einde'); } roep(T.goud); }
  } else verlenging += dt;
  if (Math.hypot(puck.vx, puck.vy) < .4 && Math.abs(puck.y - L / 2) < L / 2 - .4) stil += dt; else stil = 0;
  if (stil > 6) legPuck(0);
  spoor.push({ x: puck.x, y: puck.y }); if (spoor.length > 26) spoor.shift();
}
function vonk(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 6; vonken.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: .05 + Math.random() * .1 }); } }

/* ============================================================
   5. GELUID
   ============================================================ */
let audio;
function piep(van, tot, duur, vorm = 'triangle', hard = .12) {
  if (!geluid) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = vorm; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(tot, t + duur);
    g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(t + duur);
  } catch {}
}
const tik = (f, d) => piep(f, f * .6, d, 'square', .05);

/* ============================================================
   6. TEKENEN
   ============================================================ */
const ov = (x, y, rx, ry, kleur, r = 0) => { c.fillStyle = kleur; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); };
const vorm = (d, kleur) => { c.fillStyle = kleur; c.fill(new Path2D(d)); };
const lijn = (d, dik, kleur) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const op = (x, y, f, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
const ruis = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const oog = (x, y, r = .1) => { ov(x, y, r, r * 1.2, '#3b1f33'); ov(x + r * .3, y - r * .4, r * .32, r * .32, '#fff'); };

// Koppen in een cirkel met straal 1
const KOP = {
  luiaard(blij) {
    ov(0, 0, .82, .76, '#8a6248'); lijn('M-.2-.72L-.28-.92M0-.76L.02-.98M.2-.72L.3-.9', .13, '#8a6248'); ov(0, .08, .64, .54, '#f1dcb8');
    ov(-.32, .05, .27, .16, '#6a4636', -.45); ov(.32, .05, .27, .16, '#6a4636', .45);
    if (blij) { oog(-.29, .03, .1); oog(.29, .03, .1); } else lijn('M-.4.05Q-.3.14-.19.06M.4.05Q.3.14.19.06', .06, '#fbeeda');
    ov(0, .22, .14, .1, '#3b1f33'); lijn(blij ? 'M-.24.36Q0 .66.24.36' : 'M-.2.38Q0 .52.2.38', .06, '#3b1f33'); ov(-.46, .28, .1, .07, '#e79a83'); ov(.46, .28, .1, .07, '#e79a83');
  },
  nijlpaard(blij) { for (const s of [-1, 1]) { ov(s * .52, -.66, .2, .22, '#74506a'); ov(s * .52, -.64, .1, .12, '#c79aa5'); } ov(0, -.12, .74, .66, '#9a6d86'); ov(0, .36, .8, .48, '#b88ba0'); for (const s of [-1, 1]) { oog(s * .3, -.3, .11); ov(s * .3, .18, .08, .06, '#74506a'); } lijn(blij ? 'M-.45.42Q0 .85.45.42' : 'M-.45.5Q0 .62.45.5', .07, '#74506a'); vorm('M-.2.55h.14v.16h-.14zM.08.55h.14v.16H.08z', '#fff8e8'); },
  giraf(blij) { for (const s of [-1, 1]) { lijn(`M${s * .2}-.6L${s * .26}-.92`, .11, '#b5652f'); ov(s * .27, -.92, .1, .1, '#b5652f'); ov(s * .72, -.38, .26, .13, '#efb95c', s * .4); } ov(0, -.1, .58, .66, '#efb95c'); for (const [x, y] of [[-.32, -.42], [.3, -.5], [.02, -.35]]) ov(x, y, .12, .1, '#b5652f'); ov(0, .42, .5, .4, '#fbe0ae'); for (const s of [-1, 1]) { oog(s * .3, -.08, .11); ov(s * .16, .32, .05, .06, '#b5652f'); } lijn(blij ? 'M-.25.5Q0 .78.25.5' : 'M-.2.58Q0 .66.2.58', .06, '#8a4a2a'); },
  struisvogel(blij) { ov(0, .15, .82, .72, '#3b2f3f'); for (let i = 0; i < 7; i++) ov(Math.cos(i * .9) * .7, .15 + Math.sin(i * .9) * .62, .2, .16, '#57465c', i); ov(0, -.05, .5, .52, '#e8a58c'); lijn('M-.15-.5L-.24-.85M0-.54V-.92M.15-.5L.24-.85', .08, '#3b2f3f'); for (const s of [-1, 1]) { ov(s * .22, -.14, .18, .21, '#fff'); ov(s * .22, -.1, .08, .11, '#3b1f33'); } vorm(blij ? 'M-.3.12H.3L0 .62z' : 'M-.28.12H.28L0 .44z', '#d8883f'); if (blij) lijn('M-.2.26H.2', .05, '#8a4a2a'); },
  olifant(blij) { for (const s of [-1, 1]) { ov(s * .66, -.05, .36, .56, '#6c5f7b'); ov(s * .66, -.03, .22, .4, '#c79aa5'); } ov(0, -.1, .56, .64, '#8d7f97'); lijn(blij ? 'M0 .2C0 .6.5.75.5.3' : 'M0 .2C0 .5.05.7.2.82', .28, '#8d7f97'); vorm('M-.3.3Q-.4.6-.2.7L-.14.36zM.3.3Q.4.6.24.66L.16.36z', '#fff3d9'); for (const s of [-1, 1]) oog(s * .26, -.2, .1); },
  octopus(blij) { for (let i = 0; i < 6; i++) { const a = .35 + i * .49, z = Math.sin(tijd * 4 + i) * .07; ov(Math.cos(a) * .78, .1 + Math.sin(a) * .72 + z, .2, .2, i % 2 ? '#8d3273' : '#b8478f'); } ov(0, -.12, .74, .74, '#b8478f'); ov(-.26, -.5, .26, .14, '#d670b0', -.5); for (const s of [-1, 1]) { ov(s * .28, -.06, .21, .25, '#fff'); ov(s * .28, 0, .1, .14, '#3b1f33'); lijn(`M${s * .48}-.42L${s * .14}-.32`, .08, '#3b1f33'); } lijn(blij ? 'M-.2.32Q0 .55.2.32' : 'M-.18.4Q0 .3.18.4', .07, '#3b1f33'); }
};
function dier(s, ring, om) {
  ov(s.x + .08, s.y + .16, s.r * 1.02, s.r, 'rgba(30,70,110,.28)'); ov(s.x, s.y, s.r, s.r, ring); ov(s.x, s.y, s.r * .86, s.r * .86, '#fff3d9');
  op(s.x, s.y, () => { if (om) c.rotate(Math.PI); c.rotate(Math.max(-.3, Math.min(.3, s.vx * .015)) * (om ? -1 : 1)); if (s.blij && !rustig) c.translate(0, -Math.abs(Math.sin(s.blij * 9)) * .15); KOP[s.soort](s.blij > 0); }, s.r * .92);
}
function den(x, y, s) { op(x, y, () => { ov(.1, .16, 1, .95, 'rgba(60,90,140,.22)'); for (const [r, k] of [[1, '#24584f'], [.72, '#2f7265'], [.45, '#3f8a78']]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, q = i % 2 ? r * .72 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); } ov(-.1, -.12, .24, .2, '#eef4ff'); ov(.4, .3, .16, .12, '#eef4ff'); ov(-.5, .35, .14, .1, '#eef4ff'); }, s); }

let S = 1, OX = 0, OY = 0;                             // schaal en plaats van de vijver op het scherm
function teken() {
  c.fillStyle = '#dbe6f7'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(OX, OY); c.scale(S, S); if (schud && !rustig) c.translate(Math.sin(tijd * 80) * .09 * schud, Math.cos(tijd * 67) * .09 * schud);
  const l = -OX / S, r = (W - OX) / S, b = -OY / S, o = (H - OY) / S;
  for (let i = 0; i < 40; i++) ov(l + ruis(i) * (r - l), b + ruis(i + 50) * (o - b), .5 + ruis(i + 9) * 1.4, .25 + ruis(i + 7) * .5, '#cddaf0');
  for (let i = 0; i < 46; i++) { const x = l + ruis(i + 100) * (r - l), y = b + ruis(i + 160) * (o - b); if (x > -2 && x < B + 2 && y > -2.2 && y < L + 2.2) continue; den(x, y, .8 + ruis(i + 210) * .7); }
  // sneeuwrand, doelen en ijs
  const vak = (m, rad) => { c.beginPath(); c.roundRect(-m, -m, B + 2 * m, L + 2 * m, rad); c.fill(); };
  c.fillStyle = 'rgba(60,90,140,.2)'; c.save(); c.translate(.12, .22); vak(.72, I.hoek + .7); c.restore(); c.fillStyle = '#fff'; vak(.7, I.hoek + .7); c.fillStyle = '#e4ecf9'; vak(.32, I.hoek + .32);
  const db = doelBreed();
  for (const [y, k] of [[-.95, '#d8382f'], [L - .05, '#2f7d5b']]) { c.fillStyle = k; c.beginPath(); c.roundRect(B / 2 - db / 2 - .15, y, db + .3, 1, .25); c.fill(); c.fillStyle = '#3b1f33'; c.fillRect(B / 2 - db / 2, y + (y < 0 ? .2 : 0), db, .8); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .04; c.beginPath(); for (let x = .3; x < db; x += .3) { c.moveTo(B / 2 - db / 2 + x, y + (y < 0 ? .2 : 0)); c.lineTo(B / 2 - db / 2 + x, y + (y < 0 ? 1 : .8)); } c.stroke(); }
  const g = c.createLinearGradient(0, 0, B, L); g.addColorStop(0, '#a9dcee'); g.addColorStop(.5, '#c6ebf5'); g.addColorStop(1, '#94cfe6'); c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, B, L, I.hoek); c.fill();
  c.save(); c.beginPath(); c.roundRect(0, 0, B, L, I.hoek); c.clip();
  for (let i = 0; i < 16; i++) { const x = ruis(i + 300) * B, y = ruis(i + 330) * L, a = ruis(i + 360) * 3, q = .5 + ruis(i + 390) * 1.6; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .04; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * q, y + Math.sin(a) * q, x + Math.cos(a + .4) * q * 1.8, y + Math.sin(a + .4) * q * 1.8); c.stroke(); }
  vorm(`M-1 5L4-1H6L-1 8z`, 'rgba(255,255,255,.22)'); vorm(`M${B - 5} ${L + 1}L${B + 1} ${L - 6}V${L - 4}L${B - 3} ${L + 1}z`, 'rgba(255,255,255,.22)');
  // belijning en stand
  c.strokeStyle = '#d8382f'; c.lineWidth = .1; c.beginPath(); c.moveTo(0, L / 2); c.lineTo(B, L / 2); c.stroke(); c.lineWidth = .08; c.beginPath(); c.arc(B / 2, L / 2, 1.7, 0, 7); c.stroke();
  if (klok > 0) { c.save(); c.lineWidth = .3; c.strokeStyle = klok < 10 ? '#d8382f' : 'rgba(40,95,145,.45)'; c.beginPath(); c.arc(B / 2, L / 2, 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * klok / I.speeltijd); c.stroke(); c.restore(); }   // de cirkel loopt leeg met de klok
  c.strokeStyle = '#4a86b8'; for (const [y, a] of [[0, 0], [L, Math.PI]]) { c.beginPath(); c.arc(B / 2, y, 2.7, a, a + Math.PI); c.stroke(); }
  c.fillStyle = 'rgba(40,95,145,.3)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '3px "Lilita One",sans-serif'; c.fillText(jij.punten, B / 2, L * .7);
  if (twee) { c.save(); c.translate(B / 2, L * .3); c.rotate(Math.PI); c.fillText(hij.punten, 0, 0); c.restore(); } else c.fillText(hij.punten, B / 2, L * .3); c.textBaseline = 'alphabetic';
  c.restore();
  // puck met spoor
  spoor.forEach((p, i) => { if (i % 2) ov(p.x, p.y, PR * i / 30, PR * i / 30, `rgba(255,255,255,${i / 60})`); });
  ov(puck.x + .06, puck.y + .12, PR, PR, 'rgba(30,70,110,.3)'); ov(puck.x, puck.y, PR, PR, '#3b1f33'); ov(puck.x, puck.y - .04, PR * .76, PR * .72, '#5a3350'); ov(puck.x, puck.y - .04, PR * .36, PR * .34, '#f28a5f');
  dier(hij, '#d8382f', twee); dier(jij, '#2f7d5b', false);
  for (const v of vonken) { c.globalAlpha = 1 - v.t / .6; ov(v.x, v.y, v.r, v.r, '#fff'); } c.globalAlpha = 1;
  c.restore();
  for (let i = 0; i < 45; i++) { const d = .4 + ruis(i + 7), y = ((ruis(i) + (rustig ? 0 : tijd * .05 * d)) % 1) * H, x = ((ruis(i + 30) + Math.sin(tijd * .4 + i) * .02) % 1) * W; ov(x, y, 1 + d * 1.5, 1 + d * 1.5, 'rgba(255,255,255,.8)'); }
}

/* ============================================================
   7. DE LUS EN DE BEDIENING
   ============================================================ */
function maat() {
  const d = Math.min(2, devicePixelRatio || 1); W = doek.clientWidth; H = doek.clientHeight; doek.width = W * d; doek.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  const boven = W > 900 ? 16 : 118; S = Math.min(W / (B + 1.5), (H - boven - 12) / (L + 2.1)); OX = (W - B * S) / 2; OY = boven + (H - boven - 12 - L * S) / 2;
}
let vorige = 0, rest = 0;
function lus(nu) {
  rest += Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu;
  while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  const k = Math.ceil(klok); $('punten').textContent = klok > 0 ? Math.floor(k / 60) + ':' + String(k % 60).padStart(2, '0') : '+' + Math.floor(verlenging) + 's';
  teken(); requestAnimationFrame(lus);
}
new ResizeObserver(maat).observe(doek); maat(); zetTeksten();
const vingers = new Map();                             // elke vinger bestuurt één dier
function volg(e) {
  const s = vingers.get(e.pointerId); if (!s) return; const x = (e.clientX - OX) / S, y = (e.clientY - OY) / S;
  s.doelX = x; s.doelY = y + (e.pointerType === 'touch' ? (s === jij ? -1.1 : 1.1) : 0);          // op gsm blijft het dier net naast je vinger zichtbaar
}
$('spel').addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; e.preventDefault(); const boven = twee && (e.clientY - OY) / S < L / 2, s = boven ? hij : jij; if (![...vingers.values()].includes(s)) vingers.set(e.pointerId, s); volg(e); });
$('spel').addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !vingers.size && fase === 'spel' && !twee) { vingers.set(e.pointerId, jij); volg(e); vingers.delete(e.pointerId); } else volg(e); });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => vingers.delete(e.pointerId));
$('spel').addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { vingers.clear(); for (const k in toetsen) toetsen[k] = false; });
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; toetsen[k] = true; if (k.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { toetsen[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
$('knop').onclick = () => { knop1(); document.activeElement.blur(); };
$('knop2').onclick = () => { knop2(); document.activeElement.blur(); };
$('geluid').onclick = () => { geluid = !geluid; zetTeksten(); document.activeElement.blur(); };
$('taal').onclick = () => { taal = taal === 'nl' ? 'en' : 'nl'; bewaar('arcade-taal', taal); zetTeksten(); document.activeElement.blur(); };
requestAnimationFrame(lus);
