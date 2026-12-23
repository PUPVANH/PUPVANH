// Dartsavond — gewone JavaScript, geen bouwstap.
// Instellingen, tegenstanders en teksten staan bovenaan (deel 1).

/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  start: 301,          // vanaf hoeveel punten je aftelt
  dubbel: true,        // moet je op een dubbel eindigen? (true = ja, false = nee)
  groot: 80,           // straal van de cirkel op zijn grootst (in millimeter op het bord)
  klein: 6,            // straal op zijn kleinst (hoger = moeilijker)
  tempo: 0.8,          // seconden om van groot naar klein en terug te gaan (lager = sneller = moeilijker)
  sneller: 0.95,       // na elke winst gaat de cirkel sneller (0.95 = 5%, 1 = altijd even snel)
  tegen: 30,           // hoe ver je tegenstander ernaast gooit in match 1 (hoger = slechter)
  beter: 0.87          // na elke winst gooit hij preciezer (0.87 = 13% beter)
};
// Je tegenstanders, één per match. Na de laatste begint de rij opnieuw, telkens sterker
const TEGENSTANDERS = ['nijlpaard', 'giraf', 'struisvogel', 'olifant', 'octopus'];
const TEKST = {
  nl: {
    naam: "Dartsavond", aan: "Geluid aan", uit: "Geluid uit", jij: "Jij", s1: "Speler 1", s2: "Speler 2",
    start: "Klaar om te gooien?", uitleg: "Hou ingedrukt en schuif de cirkel naar waar je wil gooien. Hij wordt snel groot en klein. Laat los als hij klein is: hoe kleiner, hoe preciezer. Eindig exact op 0 met een dubbel (buitenste ring) of de bull.",
    een: "1 speler", twee: "2 spelers", verder: "Volgende match", opnieuw: "Revanche", menu: "Menu", gewonnen: "Gewonnen!", wint: " wint!", nu: "Nu tegen: ",
    match: "Match ", dood: "Kapot!", naast: "Naast", hou: "Hou de cirkel op het bord", verliesTekst: "Nog eens proberen?", tweeTekst: "Tijd voor revanche.",
    nijlpaard: "Nijlpaard", giraf: "Giraf", struisvogel: "Struisvogel", olifant: "Olifant", octopus: "Octopus",
    hallo: ["Geef mij die pijlen maar!"], goed: ["Zo doen we dat!", "Amai, die zit!", "Recht in de roos. Bijna."], slecht: ["De muur leeft nog.", "Dat was de warming-up."], kapot: ["Kapot! We eindigen op een dubbel, hé.", "Te veel. Opnieuw!"], wacht: ["Laat maar zien, jij.", "Eens kijken wat die kan."], sip: ["Volgende keer pakken we hem."], blij: ["Kampioen! Trakteren!"]
  },
  en: {
    naam: "Darts night", aan: "Sound on", uit: "Sound off", jij: "You", s1: "Player 1", s2: "Player 2",
    start: "Ready to throw?", uitleg: "Hold and slide the circle to where you want to throw. It quickly grows and shrinks. Let go when it is small: the smaller, the more precise. Finish on exactly 0 with a double (outer ring) or the bull.",
    een: "1 player", twee: "2 players", verder: "Next match", opnieuw: "Rematch", menu: "Menu", gewonnen: "You win!", wint: " wins!", nu: "Up next: ",
    match: "Match ", dood: "Bust!", naast: "Miss", hou: "Keep the circle on the board", verliesTekst: "Try again?", tweeTekst: "Time for a rematch.",
    nijlpaard: "Hippo", giraf: "Giraffe", struisvogel: "Ostrich", olifant: "Elephant", octopus: "Octopus",
    hallo: ["Hand me those darts!"], goed: ["That's how it's done!", "Wow, that's in!", "Bullseye. Nearly."], slecht: ["The wall survived.", "That was the warm-up."], kapot: ["Bust! We finish on a double, remember.", "Too many. Again!"], wacht: ["Go on then, show us.", "Let's see what this one can do."], sip: ["We'll get them next time."], blij: ["Champion! Drinks on me!"]
  }
};

/* ============================================================
   2. HET BORD: maten in millimeter vanaf het midden
   ============================================================ */
const VAKKEN = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const RING = { bull: 8, groen: 19, drie1: 93, drie2: 107, twee1: 155, twee2: 170, rand: 222 };
function punten(x, y) {                              // geeft { p: punten, t: tekst, k: keer } voor een plek op het bord
  const r = Math.hypot(x, y); if (r <= RING.bull) return { p: 50, t: 'Bull', k: 2 }; if (r <= RING.groen) return { p: 25, t: '25', k: 1 }; if (r > RING.twee2) return { p: 0, t: '0', k: 0 };
  const v = VAKKEN[Math.floor(((Math.atan2(x, -y) * 180 / Math.PI + 369) % 360) / 18)], k = r >= RING.drie1 && r <= RING.drie2 ? 3 : r >= RING.twee1 ? 2 : 1;
  return { p: v * k, t: (k === 3 ? 'T' : k === 2 ? 'D' : '') + v, k };
}
function plek(v, k) {                                // midden van een vak, om op te mikken
  if (v === 25) return { x: 0, y: 0 }; const a = VAKKEN.indexOf(v) * Math.PI / 10, r = k === 3 ? (RING.drie1 + RING.drie2) / 2 : k === 2 ? (RING.twee1 + RING.twee2) / 2 : 130; return { x: Math.sin(a) * r, y: -Math.cos(a) * r };
}
function tip(rest) {                                 // beste mikpunt voor wat er nog staat
  if (rest === 50) return { v: 25, k: 2 };
  if (!I.dubbel && rest <= 20) return { v: rest, k: 1 };
  if (rest <= 40 && rest % 2 === 0) return { v: rest / 2, k: 2 };                        // rechtstreeks op de dubbel
  if (rest <= 60) for (const over of [32, 40, 16, 24, 20, 8, 36, 12, 4, 2]) if (rest - over > 0 && rest - over <= 20) return { v: rest - over, k: 1 };   // eerst een mooie dubbel klaarleggen
  return { v: rest === 61 ? 19 : 20, k: 3 };
}

/* ============================================================
   3. TOESTAND
   fase: menu > mik > uithaal > vlieg > pauze > mik of denk ... > einde
   ============================================================ */
const I = INSTELLINGEN, $ = id => document.getElementById(id);
const doek = $('doek'), c = doek.getContext('2d');
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let taal = (navigator.language || 'nl').startsWith('nl') ? 'nl' : 'en', ronde = 1;
try { taal = localStorage.getItem('arcade-taal') || taal; ronde = +localStorage.getItem('darts-ronde') || 1; } catch {}
let T = TEKST[taal], fase = 'menu', tijd = 0, sinds = 0, geluid = true, twee = false, W = 0, H = 0, BX = 0, BY = 0, S = 1;
let rest_ = [I.start, I.start], beurt = 0, pijlen = [], beginRest = I.start, winnaar = -1, hand = { x: 0, y: 100 }, doel = null, greep = null, uitslag = '', vlucht = null, doelAI = null, vorigeBeurt = '';

const bewaar = (sleutel, waarde) => { try { localStorage.setItem(sleutel, waarde); } catch {} };
const kies = l => l[Math.floor(Math.random() * l.length)], gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
const dier = (n = ronde) => TEGENSTANDERS[(n - 1) % TEGENSTANDERS.length];
const isBot = () => !twee && beurt === 1;
function zetTeksten() {
  T = TEKST[taal]; document.documentElement.lang = taal;
  $('naam').textContent = T.naam + (twee || fase === 'menu' ? '' : ' · ' + T.match + ronde); $('taal').textContent = taal === 'nl' ? 'EN' : 'NL'; $('geluid').textContent = geluid ? T.aan : T.uit;
  $('stand').innerHTML = [0, 1].map(i => `<div class="${fase !== 'menu' && fase !== 'einde' && beurt === i ? 'aan' : ''}">${twee ? [T.s1, T.s2][i] : [T.jij, T[dier()]][i]}<b>${rest_[i]}</b></div>`).join('');
  $('worp').innerHTML = [0, 1, 2].map(i => `<span>${pijlen[i]?.t ?? '–'}</span>`).join('');
  const kaart = fase === 'menu' || fase === 'einde'; $('onder').hidden = !kaart; if (!kaart) return;
  if (fase === 'menu') { $('titel').textContent = T.start; $('tekst').textContent = T.uitleg; $('knop').textContent = T.een; $('knop2').textContent = T.twee; $('praat').textContent = ''; return; }
  $('knop2').textContent = T.menu; $('titel').textContent = twee ? [T.s1, T.s2][winnaar] + T.wint : winnaar ? T[dier()] + T.wint : T.gewonnen;
  $('tekst').textContent = twee ? T.tweeTekst : winnaar ? T.verliesTekst : T.nu + T[dier(ronde + 1)].toLowerCase() + '.'; $('knop').textContent = twee || winnaar ? T.opnieuw : T.verder;
}
function naar(f) { fase = f; sinds = 0; if (f === 'mik') nieuweHand(); zetTeksten(); }
function begin(metTwee) { twee = metTwee; rest_ = [I.start, I.start]; winnaar = -1; beurt = 0; figuur('', kies(T.hallo)); nieuweBeurt(0); }
function nieuweBeurt(b) { beurt = b; pijlen = []; beginRest = rest_[b]; greep = null; uitslag = ''; doelAI = null; naar(isBot() ? 'denk' : 'mik'); }
function knop1() { if (sinds < .4) return; if (fase === 'einde' && !twee && winnaar === 0) { ronde++; bewaar('darts-ronde', ronde); } begin(fase === 'einde' && twee); }
function knop2() { if (sinds < .4) return; if (fase === 'menu') return begin(true); if (!twee && winnaar === 0) { ronde++; bewaar('darts-ronde', ronde); } twee = false; pijlen = []; rest_ = [I.start, I.start]; naar('menu'); }

/* ============================================================
   4. MIKKEN EN GOOIEN
   ============================================================ */
// Vasthouden = de cirkel zetten, loslaten = gooien. De pijl landt ergens binnen de cirkel
function nieuweHand() { greep = null; doel = null; hand.x = 0; hand.y = 135; }
function cirkel() {                                  // straal op dit moment: in een rechte lijn van groot naar klein en terug
  const duur = I.tempo * (twee ? 1 : I.sneller ** (ronde - 1)), t = ((tijd - greep.t) / duur) % 1; return I.klein + (I.groot - I.klein) * Math.abs(1 - 2 * t);
}
function zetDoel(e) {                                // bij een vinger staat de cirkel wat hoger, zodat je hem ziet
  doel = { x: (e.clientX - BX) / S, y: (e.clientY - (e.pointerType === 'mouse' ? 0 : 70) - BY) / S, r: I.groot };
}
function drukNeer(e) { if (fase === 'mik' && !greep) { greep = { id: e.pointerId, t: tijd }; uitslag = ''; zetDoel(e); } }
function beweegNaar(e) { if (greep && greep.id === e.pointerId) zetDoel(e); }
function laatLos(e, weg) {
  if (!greep || (e.pointerId !== undefined && greep.id !== e.pointerId)) return;
  const r = cirkel(); greep = null; if (weg || fase !== 'mik') { doel = null; return; }
  if (Math.hypot(doel.x, doel.y) > RING.rand) { doel = null; uitslag = T.hou; return; }        // naast het bord losgelaten: geen worp
  werp(doel.x, doel.y, r);
}
function werp(x, y, r) { doel = { x, y, r }; piep(160, 240, .2, 'sine', .04); naar('uithaal'); }
function gooi(x, y) { vlucht = { x, y }; piep(500, 180, .16, 'sine', .06); naar('vlieg'); }
function raak() {
  const u = punten(vlucht.x, vlucht.y); pijlen.push({ ...vlucht, ...u }); vlucht = null; piep(u.p ? 190 : 110, 80, .09, 'square', .1);
  rest_[beurt] -= u.p; const totaal = pijlen.reduce((s, p) => s + p.p, 0), bot = isBot();
  const uit = rest_[beurt] === 0 && (!I.dubbel || u.k === 2), kapot = rest_[beurt] < 0 || (I.dubbel && rest_[beurt] < 2 && !uit);
  if (uit) { winnaar = beurt; [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => piep(f, f, .3), i * 110)); roep(u.t + '! 0!'); if (bot) figuur('sip', kies(T.sip)); else figuur('blij', kies(T.blij)); return naar('pauze'); }
  if (kapot) { rest_[beurt] = beginRest; pijlen.kapot = true; roep(T.dood); piep(200, 60, .5, 'sawtooth', .08); figuur(bot ? 'blij' : 'sip', bot ? '' : kies(T.kapot)); return naar('pauze'); }
  roep(u.p ? u.t === 'Bull' ? 'Bull!' : u.k > 1 ? u.t + '!' : u.t : T.naast);
  if (u.k === 3 || u.t === 'Bull') { piep(700, 1100, .2); if (!bot) figuur('blij', kies(T.goed)); } else if (!u.p && !bot) figuur('', kies(T.slecht));
  if (pijlen.length === 3 && totaal >= 100) { roep(totaal + '!'); if (!bot) figuur('blij', kies(T.goed)); }
  naar('pauze');
}
function stap(dt) {
  tijd += dt; sinds += dt;
  if (doel && (fase === 'mik' || fase === 'uithaal')) { const v = Math.min(1, dt * 18); hand.x += (doel.x - hand.x) * v; hand.y += (doel.y + 24 - hand.y) * v; }   // de hand volgt de cirkel
  if (fase === 'uithaal' && sinds > .32) { const a = Math.random() * 6.283, r = doel.r * Math.sqrt(Math.random()); gooi(doel.x + Math.cos(a) * r, doel.y + Math.sin(a) * r); }
  if (fase === 'vlieg' && sinds > .22) raak();
  if (fase === 'pauze') {
    if (winnaar >= 0) { if (sinds > 1.6) naar('einde'); }
    else if (pijlen.kapot || pijlen.length === 3) { if (sinds > 1.3) { nieuweBeurt(1 - beurt); if (isBot()) figuur('', kies(T.wacht)); else $('praat').textContent = ''; } }
    else if (sinds > .35) naar(isBot() ? 'denk' : 'mik');
  }
  if (fase === 'denk') {
    if (!doelAI) { const t = tip(rest_[1]); doelAI = { ...plek(t.v, t.k), t: .8 + Math.random() * .3 }; }
    if (sinds > doelAI.t) { const f = I.tegen * I.beter ** (ronde - 1) + 3, d = doelAI; doelAI = null; gooi(d.x + gauss() * f * .62, d.y + gauss() * f * .62); }
  }
}

/* ============================================================
   5. TEKENEN
   ============================================================ */
const ov = (x, y, rx, ry, kleur, r = 0) => { c.fillStyle = kleur; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); };
const vorm = (d, kleur) => { c.fillStyle = kleur; c.fill(new Path2D(d)); };
const lijn = (d, dik, kleur) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const op = (x, y, f, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); };
const ruis_ = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
function schik() { const breed = W > 820; S = breed ? Math.min((H - 130) / (2 * RING.rand), W * .52 / (2 * RING.rand)) : Math.min((W - 12) / (2 * RING.rand), (H - 132 - Math.min(H * .27, 220) * .8) / (2 * RING.rand)); BX = breed ? W * .68 : W / 2; BY = breed ? 24 + RING.rand * S : 136 + RING.rand * S; decor = null; $('roep').style.left = 2 * BX - W + 'px'; }
function bord() {
  const taart = (r1, r2, i, k) => { const a = (i * 18 - 99) * Math.PI / 180, b = a + Math.PI / 10; c.fillStyle = k; c.beginPath(); c.arc(0, 0, r2, a, b); c.arc(0, 0, r1, b, a, true); c.fill(); };
  ov(4, 9, RING.rand, RING.rand, 'rgba(0,0,0,.35)'); ov(0, 0, RING.rand, RING.rand, '#17121a'); ov(0, 0, RING.rand - 6, RING.rand - 6, '#221b26');
  for (let i = 0; i < 20; i++) { const z = i % 2 === 0; taart(RING.groen, RING.twee2, i, z ? '#241d27' : '#f0dfb8'); taart(RING.drie1, RING.drie2, i, z ? '#d8382f' : '#2f7d5b'); taart(RING.twee1, RING.twee2, i, z ? '#d8382f' : '#2f7d5b'); }
  c.strokeStyle = '#b9b2bd'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 20; i++) { const a = (i * 18 - 99) * Math.PI / 180; c.moveTo(Math.cos(a) * RING.groen, Math.sin(a) * RING.groen); c.lineTo(Math.cos(a) * RING.twee2, Math.sin(a) * RING.twee2); } c.stroke();
  for (const r of [RING.drie1, RING.drie2, RING.twee1, RING.twee2]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } ov(0, 0, RING.groen, RING.groen, '#2f7d5b'); c.beginPath(); c.arc(0, 0, RING.groen, 0, 7); c.stroke(); ov(0, 0, RING.bull, RING.bull, '#d8382f'); c.beginPath(); c.arc(0, 0, RING.bull, 0, 7); c.stroke();
  c.fillStyle = '#fff3d9'; c.font = '27px "Lilita One",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; VAKKEN.forEach((v, i) => { const a = i * Math.PI / 10; c.fillText(v, Math.sin(a) * 195, -Math.cos(a) * 195 + 1); }); c.textBaseline = 'alphabetic';
}
function pijl(x, y, set, s = 1) {                    // pijl in het bord: punt op (x, y), flights naar ons toe
  op(x, y, () => { c.save(); c.translate(7, 5); c.rotate(-.5); lijn('M0 6V84', 9, 'rgba(0,0,0,.28)'); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(new Path2D(FLIGHT)); c.restore(); c.rotate(-.6); grotePijl(set); }, s * .46);
}
// De twee foto's: het podium en de hand
const foto = naam => { const f = new Image(); f.src = naam; f.onload = () => { decor = null; }; return f; };
let decor = null; const podium = foto('/arcade/darts/podium.webp'), handFoto = foto('/arcade/darts/hand.webp'), print = foto('/arcade/darts/flight.webp');   // print = de tekening op de flights
// RAND = de onderkant van de wijsvinger. Alles daaronder (in pixels van de originele foto): daar komt de pijl naar ons toe
const RAND = 'M128 60Q134 98 165 119Q200 137 298 150', ONDER = new Path2D(RAND.replace('M', 'M-900 60L') + 'L900 150V2600H-900z');
function verloop(x0, y0, x1, y1, ...kl) { const g = c.createLinearGradient(x0, y0, x1, y1); kl.forEach((k, i) => g.addColorStop(i / (kl.length - 1), k)); return g; }
// Professionele pijlen: stalen punt, vat van wolfraam met grip, zwarte schacht en flights met een rand. Set 0 = speler 1, set 1 = speler 2 of het dier
const SETS = [{ accent: '#e3b04b', licht: '#ffe9ad', diep: '#7a5316', flight: '#17151c', flight2: '#3a3544' }, { accent: '#4fd0c4', licht: '#d8fffb', diep: '#17605a', flight: '#0f3f3d', flight2: '#1f7a73' }];
const FLIGHT = 'M0 83L-7 85L-27 91Q-30 92-30 96V131Q-30 134-27 135L-5 143L0 144L5 143L27 135Q30 134 30 131V96Q30 92 27 91L7 85z';
function grotePijl(nr) {                             // punt op (0, 0), flights onderaan
  const k = SETS[nr], buis = (x, y, b, h, kl) => { c.fillStyle = verloop(-b, 0, b, 0, ...kl); c.beginPath(); c.roundRect(-b, y, b * 2, h, .8); c.fill(); };
  const staal = ['#4d5259', '#c9ced4', '#ffffff', '#8d939b', '#3a3e45'], wolfraam = ['#23262b', '#7e858e', '#d5dae0', '#6a7079', '#1c1e22'], ring = [k.diep, k.accent, k.licht, k.accent, k.diep], zwart = ['#050507', '#3c3c46', '#77778a', '#24242c', '#050507'];
  c.fillStyle = verloop(-1.3, 0, 1.3, 0, ...staal); c.beginPath(); c.moveTo(0, 0); c.lineTo(1.2, 7); c.lineTo(1.2, 25); c.lineTo(-1.2, 25); c.lineTo(-1.2, 7); c.fill();
  c.fillStyle = verloop(-4, 0, 4, 0, ...wolfraam); c.fill(new Path2D('M-1.7 23H1.7L3.9 29V62L2.9 67H-2.9L-3.9 62V29z'));                    // vat, loopt taps toe
  c.fillStyle = 'rgba(8,9,12,.55)'; for (let y = 36; y < 46; y += 1.7) c.fillRect(-3.9, y, 7.8, .8); for (let y = 51; y < 60; y += 1.7) c.fillRect(-3.9, y, 7.8, .8);   // fijne groeven voor de grip
  buis(0, 31, 4.1, 2.4, ring); buis(0, 47.3, 4.1, 2.2, ring); buis(0, 61.5, 3.8, 1.8, ring);
  buis(0, 66.5, 2.1, 25, zwart); buis(0, 68.5, 2.6, 1.6, ring); buis(0, 86, 2.7, 4, ring);
  // flights: twee zichtbare vleugels en het ribbetje in het midden
  c.fillStyle = verloop(-30, 86, 30, 144, k.flight2, k.flight, k.flight2); c.fill(new Path2D(FLIGHT)); lijn(FLIGHT, 1.5, k.accent);
  if (print.naturalWidth) { const h = 51, b = h * print.naturalWidth / print.naturalHeight; c.imageSmoothingQuality = 'high'; c.drawImage(print, -b / 2, 88.5, b, h); }
  c.save(); c.clip(new Path2D(FLIGHT)); c.fillStyle = verloop(-30, 0, 0, 0, 'rgba(255,255,255,.16)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.28)'); c.fillRect(-30, 80, 30, 66); c.fillStyle = verloop(0, 0, 30, 0, 'rgba(255,255,255,.14)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.08)'); c.fillRect(0, 80, 30, 66); c.restore();   // glans en vouw
  c.fillStyle = verloop(-1, 0, 1, 0, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.35)', 'rgba(0,0,0,.35)'); c.fillRect(-.7, 88, 1.4, 55);   // het ribbetje
  c.fillStyle = verloop(-1.8, 0, 1.8, 0, k.diep, k.licht, k.diep); c.fill(new Path2D('M0 82L1.7 85V89L0 92L-1.7 89V85z'));
}
function arm(metPijl, tweede, k) {                    // k = hoe ver je uithaalt (0 tot 1). (0, 0) = de punt van de pijl
  if (!handFoto.naturalWidth) return; const m = .15, hoek = .2 - k * .08, greepPlek = 43;
  const kneep = { x: -Math.sin(hoek) * greepPlek, y: Math.cos(hoek) * greepPlek };     // hier houden de vingers het vat vast
  const hand = () => { c.translate(kneep.x, kneep.y); c.scale(m, m); c.translate(-205, -138); };
  const pijl_ = () => { c.rotate(hoek); grotePijl(tweede ? 1 : 0); };
  if (metPijl) { c.save(); c.save(); c.rotate(hoek); c.beginPath(); c.rect(-30, -5, 60, greepPlek + 3); c.restore(); c.clip(); pijl_(); c.restore(); }      // 1. voorste helft, achter de wijsvinger
  c.save(); hand(); c.drawImage(handFoto, 0, 0, handFoto.naturalWidth / .6, handFoto.naturalHeight / .6); c.restore();                                     // 2. de hand
  if (!metPijl) return;
  c.save(); hand(); c.clip(ONDER); c.translate(205, 138); c.scale(1 / m, 1 / m); c.translate(-kneep.x, -kneep.y);                                             // 3. achterste helft, voor de duim
  c.save(); c.translate(3.5, 3); c.rotate(hoek); lijn('M0 40V88', 8, 'rgba(70,25,5,.28)'); c.fillStyle = 'rgba(70,25,5,.22)'; c.fill(new Path2D(FLIGHT)); c.restore();
  c.save(); pijl_(); c.restore();
  c.save(); c.rotate(hoek); c.beginPath(); c.rect(-4.1, 25, 8.2, 42); c.restore(); c.clip(); hand(); for (const b of [60, 38, 18]) { c.strokeStyle = 'rgba(45,18,0,.22)'; c.lineWidth = b; c.stroke(new Path2D(RAND)); }      // schaduw van de wijsvinger op het vat
  c.restore();
}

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
function achtergrond() {                             // het podium: bovenkant bovenaan, publiek altijd onderaan
  if (!decor) {
    const d = Math.min(2, devicePixelRatio || 1); decor = document.createElement('canvas'); decor.width = W * d; decor.height = H * d; const b = decor.getContext('2d'); b.scale(d, d); b.fillStyle = '#04231f'; b.fillRect(0, 0, W, H);
    if (podium.naturalWidth) {
      const s = Math.max(W / 1448, H / 1086), w = 1448 * s, h = 1086 * s, x = W > 820 ? (W - w) * .3 : Math.min(-490 * s, W / 2 - 713 * s); b.drawImage(podium, x, 0, w, h);
      if (h > H + 2) {                                // breed scherm: het onderste stuk schuift zacht over het beeld omhoog
        const deel = document.createElement('canvas'), q = 250; deel.width = 1448; deel.height = q; const e = deel.getContext('2d'); e.drawImage(podium, 0, 1086 - q, 1448, q, 0, 0, 1448, q);
        e.globalCompositeOperation = 'destination-in'; const g = e.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#000'); e.fillStyle = g; e.fillRect(0, 0, 1448, q); b.drawImage(deel, x, H - q * s, w, q * s);
      }
    }
  }
  c.drawImage(decor, 0, 0, W, H);
  if (fase === 'pauze' && pijlen.at(-1)?.k > 1 && !rustig) { const g = c.createRadialGradient(BX, BY, RING.rand * S * .8, BX, BY, RING.rand * S * 1.9); g.addColorStop(0, `rgba(75,255,150,${.4 * Math.max(0, 1 - sinds / .8)})`); g.addColorStop(1, 'rgba(75,255,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }   // lichtflits bij dubbel of triple
}
function teken() {
  const breed = W > 820; achtergrond();
  op(BX, BY, () => {
    bord();
    if (fase === 'mik' && rest_[beurt] <= 60) { const t = tip(rest_[beurt]), p = plek(t.v, t.k); c.strokeStyle = '#ffd97e'; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.arc(p.x, p.y, 15 + (rustig ? 0 : Math.sin(tijd * 5) * 2), 0, 7); c.stroke(); c.setLineDash([]); }   // hint bij het uitgooien
    pijlen.forEach(p => pijl(p.x, p.y, beurt));
    if (vlucht) { const t = Math.min(1, sinds / .22), k = 1 - t; pijl(vlucht.x + k * ((isBot() ? 40 : hand.x) - (isBot() ? 0 : vlucht.x)), vlucht.y + k * (isBot() ? 190 : hand.y + 50 - vlucht.y) - Math.sin(t * 3.14) * 26, beurt, 1 + k * 2.4); }
    if (doel && (greep || fase === 'uithaal' || fase === 'vlieg' && !isBot())) { const r = greep ? cirkel() : doel.r, d = (r - I.klein) / (I.groot - I.klein); c.lineWidth = 9; c.strokeStyle = 'rgba(23,18,26,.65)'; c.beginPath(); c.arc(doel.x, doel.y, r, 0, 7); c.stroke(); c.lineWidth = 5; c.strokeStyle = d < .12 ? '#4be08a' : d < .45 ? '#ffd23e' : '#ff3b30'; c.stroke(); ov(doel.x, doel.y, 2.5, 2.5, '#fff'); }   // rood = onzeker, groen = precies
  }, S);
  // de arm van de darter, of het hoofd van de tegenstander
  const eigen = !isBot() && fase !== 'menu' && fase !== 'einde', h = { x: hand.x, y: hand.y + (fase === 'mik' && !greep && !rustig ? Math.sin(tijd * 2) * 4 : 0) }, k = fase === 'uithaal' ? Math.min(1, sinds / .28) : fase === 'vlieg' ? 1 - sinds / .1 : 0, in_ = fase === 'mik' ? Math.max(0, 1 - sinds / .25) : 0, weg = fase === 'vlieg' ? sinds / .22 : 0;
  // je resterende pijlen
  if (eigen) for (let i = 0; i < 3 - pijlen.length - (fase === 'mik' ? 1 : 0) - (fase === 'vlieg' || fase === 'uithaal' ? 1 : 0); i++) pijl(W - 48 - i * 26, breed ? H - 64 : BY + RING.rand * S + 10, beurt, .85);
  if (eigen && (fase === 'mik' || fase === 'uithaal' || fase === 'vlieg')) op(BX + h.x * S, BY + h.y * S + (k * 70 * S) + (in_ * in_ + weg * weg) * H * .6, () => arm(fase !== 'vlieg', beurt, Math.max(0, k)), S * 1.45 * (1 + Math.max(0, k) * .1));
  if (fase !== 'menu' && fase !== 'einde' && isBot()) op(BX + (breed ? 0 : 60), H - (breed ? 62 : 150) - (rustig ? 0 : Math.abs(Math.sin(tijd * 4)) * 5) - (fase === 'vlieg' ? 16 : 0), () => { ov(0, 0, 1.2, 1.2, '#d8382f'); ov(0, 0, 1.06, 1.06, '#fff3d9'); KOP[dier()](pijlen.at(-1)?.k === 3); }, breed ? 58 : 46);
  if (uitslag && fase === 'mik' && !isBot()) { c.font = '20px "Lilita One",sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#17121a'; const uy = BY - RING.rand * S * .3; c.strokeText(uitslag, BX, uy); c.fillStyle = '#ffd97e'; c.fillText(uitslag, BX, uy); }
}

/* ============================================================
   GELUID, LUS EN KNOPPEN
   ============================================================ */
let audio;
function piep(van, tot, duur, soort = 'triangle', hard = .12) {
  if (!geluid) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = soort; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(tot, t + duur);
    g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(t + duur);
  } catch {}
}
let roepTijd, figuurTijd;
function roep(t) { $('roep').textContent = t; $('roep').classList.add('toon'); clearTimeout(roepTijd); roepTijd = setTimeout(() => $('roep').classList.remove('toon'), 900); }
function figuur(stemming, zin) {                     // stemming: 'blij', 'sip' of ''
  const f = $('figuur'); f.className = ''; void f.offsetWidth; f.className = stemming; if (zin !== undefined) $('praat').textContent = zin;
  clearTimeout(figuurTijd); figuurTijd = setTimeout(() => { f.className = ''; }, 1500);
}
function maat() { const d = Math.min(2, devicePixelRatio || 1); W = doek.clientWidth; H = doek.clientHeight; doek.width = W * d; doek.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); schik(); }
let vorige = 0, rest = 0;
function lus(nu) {
  rest += Math.min(.05, (nu - vorige) / 1000 || 0); vorige = nu;
  while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  teken(); requestAnimationFrame(lus);
}
new ResizeObserver(maat).observe(doek); maat(); zetTeksten();
const opSpel = e => !e.target.closest('button,a');
$('spel').addEventListener('pointerdown', e => { if (opSpel(e) && e.button === 0) { e.preventDefault(); drukNeer(e); } });
$('spel').addEventListener('pointermove', e => beweegNaar(e));
addEventListener('pointerup', e => laatLos(e, false)); addEventListener('pointercancel', e => laatLos(e, true)); addEventListener('blur', e => laatLos(e, true));
$('spel').addEventListener('contextmenu', e => e.preventDefault());
$('knop').onclick = () => { knop1(); document.activeElement.blur(); };
$('knop2').onclick = () => { knop2(); document.activeElement.blur(); };
$('geluid').onclick = () => { geluid = !geluid; zetTeksten(); document.activeElement.blur(); };
$('taal').onclick = () => { taal = taal === 'nl' ? 'en' : 'nl'; bewaar('arcade-taal', taal); zetTeksten(); document.activeElement.blur(); };
requestAnimationFrame(lus);
