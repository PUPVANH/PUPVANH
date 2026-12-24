// regels.js: het spel zelf (instellingen, botsingen, tegenstander, geluid). Hier zit niets van het decor in.
/* ============================================================
   1. INSTELLINGEN: hier kan je zelf veilig aan draaien
   ============================================================ */
const INSTELLINGEN = {
  speeltijd: 45,     // seconden per match
  glijden: .14,      // hoe snel de puck vertraagt (lager = gladder)
  maxPuck: 2100,     // topsnelheid van de puck
  maxSlag: 3000      // hoe snel jouw pusher je vinger volgt
};
const NR = klemNr(parseInt(location.hash.slice(1)) || 1), LEVEL = LEVELS[NR - 1]; function klemNr(n) { return Math.max(1, Math.min(LEVELS.length, n)); }      // spel#4 = level 4
const TEGENSTANDER = LEVEL.tegen;
// jouw keuze uit het menu, bv. spel#4-ff7a1f-fire
const [, mk, me] = location.hash.slice(1).split('-'), MIJN = { kleur: /^[0-9a-f]{6}$/i.test(mk) ? '#' + mk : COLORS[0][1], effect: EFFECTS.some(e => e[0] === me) ? me : 'glow' };
const TEKST = {
  start: [LEVEL.naam, LEVEL.uitleg, LEVEL.knop],
  winst: ['You win!', NR < LEVELS.length ? 'Next up: ' + LEVELS[NR].naam + '.' : 'You beat them all. You are the champion.', NR < LEVELS.length ? 'Next level' : 'Back to levels'],
  verlies: [TEGENSTANDER.naam + ' wins', 'Defend first, then strike back fast.', 'Rematch']
};
// Het veld. Midden = 0,0. Jij speelt aan de kant van +y.
const VELD = { breed: 400, lang: 680, hoek: 115, doel: LEVEL.doel };      // halve breedte, halve lengte, ronding, half doel
// De lichtshow, in seconden
const SHOW = LEVEL.show;
const SHOWDUUR = SHOW.tellen + 3 * SHOW.tik, AANTAL_FAKKELS = LEVEL.fakkels, AANTAL_LAMPEN = 14;

/* ============================================================
   2. TOESTAND   fase: laden > menu > show > spel > goal > ... > einde
   ============================================================ */
const I = INSTELLINGEN, V = VELD, BOT = TEGENSTANDER, PR = 31, R = 56, $ = id => document.getElementById(id);
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), zacht = t => { t = klem(t, 0, 1); return t * t * (3 - 2 * t); };
let fase = 'laden', sinds = 0, tijd = 0, klok = I.speeltijd, geluid = true, winnaar = null, scoorder = null, schud = 0, stil = 0, tel = 0, telF = 0, brul = 0;
const speler = y => ({ x: 0, y, vx: 0, vy: 0, dx: 0, dy: y, punten: 0 });
let jij = speler(480), hij = speler(-480), puck = { x: 0, y: 0, vx: 0, vy: 0 }, gezien = [], gebeurd = [], ai = { t: 0, fout: 0, slag: 0, rx: 0, ry: 1, doel: 0 };
let extra = 0;                                       // seconden in de verlenging: de tegenstander wordt dan stilaan moe
const toetsen = {}, meld = (soort, x, y, kracht) => gebeurd.push({ soort, x, y, kracht });      // arena.js leest deze lijst en maakt er vonken en licht van

function legPuck(kant) { puck = { x: 0, y: kant * 130, vx: 0, vy: 0 }; gezien = []; stil = 0; ai.slag = 0; }
function naar(f) {
  fase = f; sinds = 0; $('sla').hidden = f !== 'show'; $('paneel').hidden = f !== 'menu' && f !== 'einde';
  if (f === 'menu' || f === 'einde') { const t = f === 'menu' ? TEKST.start : winnaar === jij ? TEKST.winst : TEKST.verlies; $('titel').textContent = t[0]; $('tekst').textContent = t[1]; $('start').textContent = t[2]; $('start').hidden = false; $('nog').hidden = !(f === 'einde' && winnaar === jij); if (f === 'einde' && winnaar === jij) parent.postMessage({ soort: 'gewonnen', level: NR }, '*'); }
}
function knop() { if (fase === 'einde' && winnaar === jij) parent.postMessage({ soort: 'volgende', level: NR }, '*'); else begin(); }
function begin() { jij = speler(480); hij = speler(-480); klok = I.speeltijd; extra = 0; winnaar = null; legPuck(0); tel = telF = brul = 0; naar('show'); }

/* ============================================================
   3. BOTSINGEN
   ============================================================ */
function uitHoek(x, y, r) {
  const mx = V.breed - V.hoek, my = V.lang - V.hoek, ax = Math.abs(x) - mx, ay = Math.abs(y) - my; if (ax <= 0 || ay <= 0) return null;
  const d = Math.hypot(ax, ay); return d > V.hoek - r ? { nx: Math.sign(x) * ax / d, ny: Math.sign(y) * ay / d, te: d - V.hoek + r } : null;
}
function beweeg(s, max, dt, boven) {
  const y1 = boven ? R - V.lang : R, y2 = boven ? -R : V.lang - R, bx = V.breed - R;
  let dx = (klem(s.dx, -bx, bx) - s.x) / dt, dy = (klem(s.dy, y1, y2) - s.y) / dt; const v = Math.hypot(dx, dy); if (v > max) { dx *= max / v; dy *= max / v; }
  const k = Math.min(1, dt * (boven ? 28 : 60)); s.vx += (dx - s.vx) * k; s.vy += (dy - s.vy) * k; s.x = klem(s.x + s.vx * dt, -bx, bx); s.y = klem(s.y + s.vy * dt, y1, y2);
  const h = uitHoek(s.x, s.y, R); if (h) { s.x -= h.nx * h.te; s.y -= h.ny * h.te; }
}
function kaats(nx, ny, veer) { const v = puck.vx * nx + puck.vy * ny; if (v >= 0) return 0; puck.vx -= (1 + veer) * v * nx; puck.vy -= (1 + veer) * v * ny; return -v; }
function rand(v) { if (v < 120) return; const k = Math.min(1, v / 1300); tik(230 + k * 110, .08, .06 + k * .1); meld('rand', puck.x, puck.y, k); }
function pusherRaakt(s) {
  const dx = puck.x - s.x, dy = puck.y - s.y, d = Math.hypot(dx, dy) || .01; if (d >= R + PR) return;
  const nx = dx / d, ny = dy / d; puck.x = s.x + nx * (R + PR); puck.y = s.y + ny * (R + PR); const rel = (puck.vx - s.vx) * nx + (puck.vy - s.vy) * ny; if (rel >= 0) return;
  puck.vx -= 1.88 * rel * nx; puck.vy -= 1.88 * rel * ny;
  if (rel < -140) { const k = Math.min(1, -rel / 1800); tik(560 + k * 380, .06, .06 + k * .14); meld(s === jij ? 'jij' : 'hij', puck.x - nx * PR, puck.y - ny * PR, k); schud = Math.max(schud, k * .4); }
}
function natuur(dt) {
  beweeg(jij, I.maxSlag, dt, false); beweeg(hij, (ai.slag > 0 ? BOT.slag : BOT.snel) * Math.max(.4, 1 - extra * (BOT.moe ?? .025)), dt, true);
  const rem = 1 - I.glijden * dt; puck.vx *= rem; puck.vy *= rem; const v = Math.hypot(puck.vx, puck.vy); if (v > I.maxPuck) { puck.vx *= I.maxPuck / v; puck.vy *= I.maxPuck / v; }
  puck.x += puck.vx * dt; puck.y += puck.vy * dt; pusherRaakt(jij); pusherRaakt(hij);
  const bx = V.breed - PR, by = V.lang - PR, kx = Math.sign(puck.x) || 1, ky = Math.sign(puck.y) || 1, inDoel = Math.abs(puck.x) < V.doel;
  if (Math.abs(puck.x) > bx) { puck.x = kx * bx; rand(kaats(-kx, 0, .9)); }
  if (!inDoel) { if (Math.abs(puck.y) > by) { puck.y = ky * by; rand(kaats(0, -ky, .9)); } }
  else if (Math.abs(puck.y) > by) { const px = kx * V.doel, py = ky * V.lang, ex = puck.x - px, ey = puck.y - py, d = Math.hypot(ex, ey) || .01; if (d < PR && Math.abs(puck.y) <= V.lang) { puck.x = px + ex / d * PR; puck.y = py + ey / d * PR; const k = kaats(ex / d, ey / d, .8); if (k > 200) { piep(1400, 1250, .4, 'sine', .12); meld('paal', px, py, 1); } } else if (Math.abs(puck.y) > V.lang) puck.x = klem(puck.x, PR - V.doel, V.doel - PR); }
  const h = uitHoek(puck.x, puck.y, PR); if (h) { puck.x -= h.nx * h.te; puck.y -= h.ny * h.te; rand(kaats(-h.nx, -h.ny, .9)); }
  if (Math.hypot(puck.vx, puck.vy) < 200) { if (Math.abs(puck.x) > V.breed - 90) puck.vx -= kx * 380 * dt; if (!inDoel && Math.abs(puck.y) > V.lang - 90) puck.vy -= ky * 380 * dt; }
  for (const s of [jij, hij]) { const dx = s.x - puck.x, dy = s.y - puck.y, d = Math.hypot(dx, dy) || .01, te = R + PR - d; if (te > 1) { s.x += dx / d * te; s.y += dy / d * te; } }
  if (puck.y < -V.lang - 14) goal(jij); else if (puck.y > V.lang + 14) goal(hij);
}
function goal(s) {
  s.punten++; scoorder = s; schud = 1; meld('goal', puck.x, puck.y, 1); if (klok <= 0) winnaar = s;
  if (s === jij) [196, 247, 294, 392].forEach((f, i) => setTimeout(() => piep(f, f, .8, 'sawtooth', .06), i * 90)); else piep(180, 90, .9, 'sawtooth', .09);
  if (LEVEL.publiek) gejuich(2.6, s === jij ? .3 : .1); naar('goal');
}

/* ============================================================
   4. DE TEGENSTANDER DENKT
   ============================================================ */
function voorspelX(p, y) { const b = 2 * (V.breed - PR), t = klem((y - p.y) / (p.vy || -1), 0, 1.6); let x = (p.x + p.vx * t + b / 2) % (2 * b); if (x < 0) x += 2 * b; return (x > b ? 2 * b - x : x) - b / 2; }
function denk(dt) {
  const z = gezien[0]; if (!z) return; const p = { x: z.x + z.vx * BOT.traag * .8, y: z.y + z.vy * BOT.traag * .8, vx: z.vx, vy: z.vy }, v = Math.hypot(p.vx, p.vy);
  ai.t -= dt; ai.slag -= dt; if (ai.slag > 0) { hij.dx = p.x + ai.rx * 90; hij.dy = p.y + ai.ry * 90; return; }
  if (ai.t <= 0) { ai.t = .5 + Math.random() * .5; ai.fout = (Math.random() - .5) * 2 * BOT.slordig; const wand = (jij.x > p.x ? -1 : 1) * (V.breed - PR); ai.doel = Math.random() < BOT.band ? 2 * wand : jij.x > 0 ? -72 : 72; }
  if (p.y < -6 && p.y < hij.y - 12) { hij.dx = p.x + (p.x > 0 ? -108 : 108); hij.dy = p.y - 95; return; }           // puck achter hem: eromheen
  if (p.y < 10 && v < BOT.aanval) {                                                                                      // eerst achter de puck gaan staan, dan uithalen
    const ax = ai.doel + ai.fout * 2 - p.x, ay = V.lang - p.y, d = Math.hypot(ax, ay), rx = ax / d, ry = ay / d, wx = p.x - rx * 128, wy = Math.max(R - V.lang, p.y - ry * 128);
    hij.dx = wx + p.vx * .1; hij.dy = wy + p.vy * .1; if (Math.hypot(hij.x - wx, hij.y - wy) < 36) { ai.slag = .24; ai.rx = rx; ai.ry = ry; } return;
  }
  if (p.vy < -60) { hij.dx = klem(voorspelX(p, -560) + ai.fout, -210, 210); hij.dy = -575; } else { hij.dx = p.x * .32; hij.dy = BOT.wacht; }
}

/* ============================================================
   5. ÉÉN STAPJE TIJD
   ============================================================ */
function stap(dt) {
  tijd += dt; sinds += dt; schud = Math.max(0, schud - dt * 2.4);
  if (fase === 'show') {
    if (LEVEL.publiek && !brul && sinds > SHOW.bogen) { brul = 1; gejuich(3.4, .16); }
    while (telF < AANTAL_FAKKELS && sinds > SHOW.fakkels + telF * SHOW.fakkelStap) { vuur(.5, .16); meld('fakkel', telF++, 0, 1); }
    while (tel < AANTAL_LAMPEN && sinds > SHOW.lampen + tel * SHOW.lampStap) { tik(150 + tel * 12, .1, .07); meld('lamp', tel++, 0, 1); }
    for (let i = 0; i < 3; i++) if (tel === AANTAL_LAMPEN + i && sinds > SHOW.tellen + i * SHOW.tik) { tel++; trom(); meld('tel', 0, 0, 1); }
    if (sinds >= SHOWDUUR) { trom(); piep(392, 392, .7, 'sawtooth', .06); piep(588, 588, .7, 'sawtooth', .05); meld('start', 0, 0, 1); naar('spel'); } return;
  }
  if (fase === 'goal') { beweeg(jij, I.maxSlag, dt, false); hij.dx = 0; hij.dy = -480; beweeg(hij, 500, dt, true); if (sinds > 2.1) { if (winnaar) naar('einde'); else { legPuck(scoorder === jij ? -1 : 1); naar('spel'); } } return; }
  if (fase !== 'spel') { hij.dx = Math.sin(tijd) * 130; hij.dy = -450; beweeg(hij, 400, dt, true); return; }
  const w = 90; if (toetsen.ArrowLeft) jij.dx = jij.x - w; if (toetsen.ArrowRight) jij.dx = jij.x + w; if (toetsen.ArrowUp) jij.dy = jij.y - w; if (toetsen.ArrowDown) jij.dy = jij.y + w;
  gezien.push({ ...puck }); while (gezien.length > 1 && gezien.length > BOT.traag * 120) gezien.shift(); denk(dt);
  for (let i = 0; i < 3 && fase === 'spel'; i++) natuur(dt / 3); if (fase !== 'spel') return;
  if (klok > 0) { const voor = Math.ceil(klok); klok -= dt; if (Math.ceil(klok) < voor && voor <= 11 && voor > 1) piep(740, 720, .06); if (klok <= 0) { klok = 0; trom(); if (jij.punten !== hij.punten) { winnaar = jij.punten > hij.punten ? jij : hij; return naar('einde'); } } } else extra += dt;
  stil = Math.hypot(puck.vx, puck.vy) < 25 ? stil + dt : 0; if (stil > 5) legPuck(0);
}

/* ============================================================
   6. GELUID
   ============================================================ */
let audio;
const metAudio = f => { if (!geluid) return; try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); f(audio, audio.currentTime); } catch {} };
function piep(van, tot, duur, vorm = 'triangle', hard = .12) { metAudio((a, t) => { const o = a.createOscillator(), g = a.createGain(); o.type = vorm; o.frequency.setValueAtTime(van, t); o.frequency.exponentialRampToValueAtTime(tot, t + duur); g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(.001, t + duur); o.connect(g).connect(a.destination); o.start(); o.stop(t + duur); }); }
const tik = (f, d, h) => { piep(f, f * .55, d, 'triangle', h); piep(f * 2.7, f * 2, d * .4, 'square', h * .2); }, trom = () => { piep(120, 42, .5, 'sine', .5); piep(260, 80, .1, 'triangle', .2); };
function vuur(duur, hard) { metAudio((a, t) => { const b = a.createBuffer(1, a.sampleRate * duur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1300, t + duur * .3); f.frequency.exponentialRampToValueAtTime(260, t + duur); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(hard, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + duur); s.connect(f).connect(g).connect(a.destination); s.start(); }); }

function gejuich(duur, hard) { metAudio((a, t) => { const b = a.createBuffer(1, a.sampleRate * duur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (.7 + .3 * Math.sin(i / a.sampleRate * 31)); for (const [hz, q] of [[650, .7], [1250, 1.2]]) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(hard, t + duur * .25); g.gain.exponentialRampToValueAtTime(.001, t + duur); s.connect(f).connect(g).connect(a.destination); s.start(); } }); }
