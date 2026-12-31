// ============================================================
//  HET SPEL: rijden, camera, bediening, tijd en ghost
//  1 rijgevoel · 2 rijden · 3 ronde · 4 beeld · 5 bediening
//  6 geluid · 7 de lus.   Banen maak je in baan.js.
// ============================================================


let audio = null, geluidAan = false;

// ---------- 1. Rijgevoel: hier draai je aan de knoppen ----------
const RIJ = {
  top: 76,            // topsnelheid in meter per seconde (76 = 274 km/u)
  boostTop: 104,      // topsnelheid tijdens een boost
  optrekken: 24,      // hoger = sneller op snelheid
  remmen: 46,
  achteruit: 12,      // snelheid achteruit
  kerbRem: 30,        // hoe hard kerbstones je afremmen
  sturen: 2.7,        // hoger = scherper sturen
  grip: 78,           // lager = gladder
  driftGrip: 27,      // grip tijdens het driften
  driftSturen: 1.45,  // hoeveel scherper je stuurt tijdens het driften
  zwaartekracht: 26,  // lager = verder springen
};
const grindOp = s => { for (const g of route.grond) if (s < g.tot) return g.soort === "beton" ? false : g.soort; return false; };
const STAP = 1 / 120, OPNAME = 6;    // de ghost bewaart 20 posities per seconde

const $ = id => document.getElementById(id);
const tijdTekst = t => t >= 60 ? Math.floor(t / 60) + ":" + (t % 60).toFixed(2).padStart(5, "0") : t.toFixed(2);
let BAAN, route, baanNaam = "sneeuw";                // worden gezet in kiesBaan()

// ---------- 2. Rijden ----------
const invoer = { links: false, rechts: false, gas: false, rem: false };
const plek = () => ({ p: V3(), t: V3(), n: V3(), r: V3(), vast: true, soort: "" });
const F = plek(), F2 = plek(), _a = V3(), _b = V3(), _m = new THREE.Matrix4();
const auto = { p: V3(), v: V3(), voor: V3(), op: V3(0, 1, 0), s: 0, lucht: false, stuur: 0, boost: 0, drift: false, luchtTijd: 0, klap: 0, weg: 0 };
let staat = "menu", tijd = 0, aftel = 0, opname = [], teller = 0, splits = [], laatste = null, beste = null, kleur = "zilver", soort = "clio";
const sleutel = () => (baanNaam === "stadion" ? "avondstadion" : baanNaam) + "-beste-v1-" + route.punten.length;
function leesBeste() { beste = null; try { const b = JSON.parse(localStorage.getItem(sleutel())); if (b && Array.isArray(b.pad) && b.pad.length > 14) beste = b; } catch (e) {} }
try { baanNaam = localStorage.getItem("djapperally-baan") || baanNaam; kleur = localStorage.getItem("djapperally-kleur") || kleur; soort = localStorage.getItem("djapperally-auto") || soort; } catch (e) {}
if (!(kleur in KLEUREN)) kleur = "zilver";
if (!(soort in AUTOS)) soort = "clio";
if (!(baanNaam in BANEN)) baanNaam = "ardennen";

function zetOp(s, snelheid) {
  baanOp(route, s, F);
  auto.p.copy(F.p); auto.voor.copy(F.t); auto.op.copy(F.n); auto.v.copy(F.t).multiplyScalar(snelheid);
  Object.assign(auto, { s, lucht: false, stuur: 0, boost: 0, drift: false, luchtTijd: 0, klap: 0, weg: 0 });
}
function terugNaarCheckpoint() {
  if (staat !== "race") return;
  if (!laatste) return begin();
  zetOp(laatste.s, laatste.v); camKlaar = false;
}

function stap() {
  if (staat === "intro") { intro += STAP; if (intro >= START.toer) telAf(START.tellen); return; }
  if (staat === "aftellen") { aftel -= STAP; if (aftel > 0) { tel(Math.ceil(aftel)); return; } staat = "race"; tel(0); wegspurt(); setTimeout(() => { if ($("groot").textContent === "GO") groot(""); }, 700); }
  if (staat !== "race" && staat !== "klaar") return;
  const a = auto, inv = staat === "klaar" ? { rem: true } : invoer, G = RIJ.zwaartekracht;
  const doel = (inv.rechts ? 1 : 0) - (inv.links ? 1 : 0);
  a.stuur += klem(doel - a.stuur, -STAP * 8, STAP * 8);
  a.boost = Math.max(0, a.boost - STAP); a.klap = Math.max(0, a.klap - STAP * 3);

  if (!a.lucht) {
    const n = a.op, v0 = a.v.length(); a.grind = grindOp(a.s); const glad_ = a.grind === "ijs" ? BAAN.gripIjs : a.grind || a.kerb ? BAAN.gripGrind : 1;   // op grind en gras heb je minder grip
    a.drift = !!inv.rem && doel !== 0 && v0 > (a.drift ? 12 : 22) && staat === "race";
    // Sturen draait de neus rond de as loodrecht op de weg
    const tempo = RIJ.sturen * v0 / (v0 + 10) / (1 + .9 * (v0 / 88) ** 2) * (a.drift ? RIJ.driftSturen : 1);
    const achteruit = a.v.dot(a.voor) < -.5;
    a.voor.applyAxisAngle(n, (achteruit ? 1 : -1) * a.stuur * tempo * STAP);
    a.voor.addScaledVector(n, -a.voor.dot(n)).normalize();
    // Snelheid splitsen: vooruit en zijwaarts wegglijden
    const zij = _a.copy(a.voor).cross(n); let vv = a.v.dot(a.voor), vz = a.v.dot(zij);
    const voorheen = Math.hypot(vv, vz), g = (a.drift ? RIJ.driftGrip * (glad_ + 1) / 2 : RIJ.grip * glad_) * STAP;
    vz -= klem(vz, -g, g);
    vv += Math.sign(vv || 1) * (voorheen - Math.hypot(vv, vz)) * (a.drift ? .72 : .85);   // bocht kost maar een beetje snelheid
    const top = a.boost > 0 ? RIJ.boostTop : RIJ.top;
    if (a.drift) vv -= 7 * STAP;
    else if (inv.rem && vv > .3) vv = Math.max(0, vv - RIJ.remmen * STAP);
    else if (inv.rem) vv = staat === "race" ? Math.max(-RIJ.achteruit, vv - 16 * STAP) : 0;   // stilstaan en blijven remmen = achteruit
    else if (a.boost > 0 && vv < top) vv += 42 * STAP;
    else if (inv.gas && vv < top) vv += RIJ.optrekken * (1 - (Math.max(0, vv) / top) ** 2) * STAP;
    else vv -= (vv > top ? 9 : 5) * Math.sign(vv) * Math.min(1, Math.abs(vv)) * STAP;
    a.v.copy(a.voor).multiplyScalar(vv).addScaledVector(zij, vz);
    a.v.y -= G * STAP; a.v.addScaledVector(n, -a.v.dot(n));                             // zwaartekracht langs de helling
  } else {
    a.drift = false; a.luchtTijd += STAP; a.v.y -= G * STAP;
    a.voor.applyAxisAngle(a.op, -a.stuur * .7 * STAP);
    _a.copy(a.v).normalize(); a.voor.lerp(_a, STAP * .9).normalize();
    a.op.lerp(_b.set(0, 1, 0), STAP * 1.2); a.op.addScaledVector(a.voor, -a.op.dot(a.voor)).normalize();
  }

  const s0 = a.s, snel = a.v.length();
  a.p.addScaledVector(a.v, STAP); a.s = zoekBaan(route, a.p, a.s, F);
  let h = _b.copy(a.p).sub(F.p).dot(F.n), zijw = _b.dot(F.r); const H = route.half;

  if (!a.lucht) {
    // Blijft de auto op de weg? De grens is ruim, zodat enkel een schans je echt lanceert.
    baanOp(route, Math.min(a.s + 1, route.punten.length - 1.01), F2);
    const bol = F2.t.dot(F.n) - F.t.dot(F.n), langs = a.v.dot(F.t), druk = bol * langs * langs + G * F.n.y;
    if (!F.vast || druk < -5) { a.lucht = true; a.luchtTijd = 0; }
    else {
      a.p.addScaledVector(F.n, -h); a.op.copy(F.n);
      a.v.addScaledVector(F.n, -a.v.dot(F.n)); const l = a.v.length(); if (l > .01) a.v.multiplyScalar(snel / l);
      a.voor.addScaledVector(F.n, -a.voor.dot(F.n)).normalize();
    }
  } else if (F.vast && h <= .02 && h > -1.5 && Math.abs(zijw) < H + route.kerb + .3) {                 // landen
    const hard = -a.v.dot(F.n);
    if (hard > 4) { a.klap = klem(hard / 22, .2, 1); geluidKlap(a.klap); }
    a.p.addScaledVector(F.n, -h); a.op.copy(F.n); a.v.addScaledVector(F.n, -a.v.dot(F.n));
    a.voor.addScaledVector(F.n, -a.voor.dot(F.n)).normalize(); a.lucht = false;
  }
  // Kerbstones: trillen en afremmen voor je de muur raakt
  a.kerb = !a.lucht && route.kerb > 0 && Math.abs(zijw) > H - .4;
  if (a.kerb) { const l = a.v.length(); if (l > 14) a.v.multiplyScalar((l - RIJ.kerbRem * STAP) / l); if (l > 8) a.klap = Math.max(a.klap, .3); }
  // Reling
  const lim = H + route.kerb - 1.15;
  if ( Math.abs(zijw) > lim) {               // in de stad houdt een onzichtbare muur je ook in de lucht binnen
    const k = Math.sign(zijw), uit = a.v.dot(F.r) * k;
    a.p.addScaledVector(F.r, k * lim - zijw);
    if (uit > 0) {
      a.v.addScaledVector(F.r, -k * uit * 1.1); a.v.multiplyScalar(1 - Math.min(.3, uit * .008));
      const r = Math.sign(a.voor.dot(F.t)) || 1; a.voor.lerp(_a.copy(F.t).multiplyScalar(r), Math.min(.3, .012 + uit * .012)).normalize();
      if (uit > 2 && !a.lucht) { if (uit > 9) a.klap = .35; vonk = { k, n: 4 }; }
    }
  }
  // Van de baan of in het gras
  // (op een schuine wand is de binnenkant laag, dus meten we loodrecht op de weg)
  const zweeft = route.straat || route.zwevend, gevallen = zweeft ? a.lucht && h < (route.straat ? -4 : -9) : a.p.y < .4;
  if (gevallen || (a.lucht && a.luchtTijd > 5)) { if (!zweeft) a.p.y = Math.max(a.p.y, .4); a.v.multiplyScalar(.97); if (a.v.y < 0) a.v.y = 0; a.weg += STAP; if (a.weg > .5) { if (staat === "race") terugNaarCheckpoint(); else a.v.set(0, 0, 0); return; } }

  if (!a.lucht) for (const b of route.boosts) if (a.s > b.van && a.s < b.tot && Math.abs(zijw - b.plek) < 2.9) a.boost = 1.1;
  if (staat !== "race") return;
  tijd += STAP; if (route.rondes) toonRonde();
  if (teller++ % OPNAME === 0) { const q = houding(a.voor, a.op); opname.push(...[a.p.x, a.p.y, a.p.z].map(v => +v.toFixed(2)), ...[q.x, q.y, q.z, q.w].map(v => +v.toFixed(3))); }
  const cp = route.poorten[splits.length];
  if (cp !== undefined && s0 < cp && a.s >= cp && Math.abs(zijw) < H + 2) { splits.push(tijd); laatste = { s: cp, v: klem(snel, 25, RIJ.top) }; const o = beste && beste.splits[splits.length - 1]; toonSplit(o ? tijd - o : null); }
  if (a.s >= route.finish && splits.length === route.poorten.length) finish();
}
const _q = new THREE.Quaternion(), _l = V3();
function houding(voor, op) { _l.copy(op).cross(voor).normalize(); _m.makeBasis(_l, _b.copy(voor).cross(_l), voor); return _q.setFromRotationMatrix(_m); }

// ---------- 3. Ronde: start, checkpoints, finish ----------
function groot(t) { if ($("groot").textContent !== String(t)) $("groot").textContent = t; }
let splitKlok;
function toonSplit(v) {
  const e = $("split"); e.hidden = false; e.className = v === null ? "" : v <= 0 ? "goed" : "slecht";
  e.textContent = v === null ? "Checkpoint " + tijdTekst(tijd) : (v <= 0 ? "−" : "+") + Math.abs(v).toFixed(2);
  clearTimeout(splitKlok); splitKlok = setTimeout(() => e.hidden = true, 1800);
}
function scherm(naam) {
  $("menu").hidden = naam !== "menu"; $("einde").hidden = naam !== "einde";
  $("hud").hidden = $("hoek").hidden = naam !== "race"; $("knoppen").classList.toggle("aan", naam === "race");
}
let ronde = 0;
function toonRonde() {
  const r = route.rondes ? klem(Math.floor((auto.s - route.start - 5) / route.rondeLengte) + 1, 1, route.rondes) : 0;
  if (r === ronde && r) return; ronde = r;
  $("record").textContent = (route.rondes > 1 ? `${T("ronde")} ${r}/${route.rondes} · ` : "") + (beste ? T("beste") + " " + tijdTekst(beste.tijd) : T("eerste"));
}
// De start: eerst een toertje rond de auto (enkel vanuit het menu), dan aftellen met de startklok. Tijden: zie start.js
let intro = 0, geteld = null;
function tel(n) {                                            // n = 5 … 1, en 0 = vertrekken
  if (n === geteld) return; geteld = n; groot(n || "GO"); wereld.start.toon(n); piepje(n ? 720 : 1440, n ? .13 : .5);
  if (n && geluidAan && window.speechSynthesis) try { const u = new SpeechSynthesisUtterance(String(n)); u.lang = taal === "nl" ? "nl-BE" : "en-GB"; u.rate = 1.3; speechSynthesis.speak(u); } catch (e) {}
}
function telAf(n) { staat = "aftellen"; aftel = n; geteld = null; introUit(); }
function introUit() { document.body.classList.remove("intro"); $("over").hidden = true; }
function wegspurt() {                                        // stof of sneeuw achter de wielen bij het vertrek
  const zij = auto.voor.clone().cross(auto.op).normalize();
  for (let i = 0; i < 16; i++) wereld.rook(auto.p.clone().addScaledVector(zij, (i % 2 ? 1 : -1) * .8).addScaledVector(auto.voor, -1.8).addScaledVector(auto.op, .15), auto.voor.clone().multiplyScalar(-2 - Math.random() * 4).addScaledVector(zij, Math.random() * 3 - 1.5).addScaledVector(auto.op, .6 + Math.random() * 1.4), THEMA.sneeuw ? THEMA.stof : "#d8d4cc", .9);
}
function begin(toer) {
  if (!wagen || $("start").disabled) return;
  zetOp(route.start, 0); tijd = 0; gezegd = -1; opname = []; teller = 0; splits = []; laatste = null; camKlaar = false; groot(""); wereld.start.toon(null);
  toer = toer === true && !matchMedia("(prefers-reduced-motion:reduce)").matches;
  $("split").hidden = true; haalSpook(); ronde = 0; toonRonde(); scherm("race");
  if (toer) { staat = "intro"; intro = 0; document.body.classList.add("intro"); $("over").hidden = false; } else telAf(START.opnieuw);
  if (document.activeElement) document.activeElement.blur();
}
function menu() { if (!route) return; zetOp(route.start, 0); tijd = 0; staat = "menu"; introUit(); if (wereld) wereld.start.toon(null); groot(""); scherm("menu"); }
function finish() {
  staat = "klaar"; groot("FINISH"); setTimeout(() => { if ($("groot").textContent === "FINISH") groot(""); }, 1050);
  const kl = ["#ff4a3c", "#ffd23c", "#19f0ff", "#ffffff", "#7dff6a"];       // confetti
  for (let i = 0; i < 56; i++) wereld.rook(auto.p.clone().addScaledVector(auto.v, .12 + Math.random() * .25).addScaledVector(F.r, (Math.random() - .5) * 13).addScaledVector(auto.op, 1 + Math.random() * 7), auto.v.clone().multiplyScalar(.75).add(V3(Math.random() * 14 - 7, Math.random() * 9, Math.random() * 14 - 7)), kl[i % 5], .9, true);
  const m = BAAN.medailles, t = +tijd.toFixed(2), oud = beste && beste.tijd, record = !beste || t < oud;
  if (record) { beste = { tijd: t, auto: soort, splits: splits.slice(), pad: opname }; try { localStorage.setItem(sleutel(), JSON.stringify(beste)); } catch (e) {} }
  const volgend = t > m.brons ? ["brons", m.brons] : t > m.zilver ? ["zilver", m.zilver] : t > m.goud ? ["goud", m.goud] : null;
  $("eindtitel").textContent = T(t <= m.goud ? "wonGoud" : t <= m.zilver ? "wonZilver" : t <= m.brons ? "wonBrons" : "klaar"); $("eindtijd").textContent = tijdTekst(t);
  $("uitslag").textContent = (oud ? record ? T("record", { s: (oud - t).toFixed(2) }) : T("trager", { s: (t - oud).toFixed(2) }) : T("ghost")) + (volgend ? T("nog", { s: (t - volgend[1]).toFixed(2), m: T(volgend[0]) }) : "");
  setTimeout(() => { if (staat === "klaar") { scherm("einde"); $("nogeens").focus(); } }, 1100);
}

// ---------- 4. Beeld ----------
let na, renderer, wereld, cam, wagen, spook, vonk = null, camKlaar = false, camSoort = 0, klokTijd = 0;
const camP = V3(), camR = V3(), camOp = V3(0, 1, 0), zichtOp = V3(0, 1, 0);
const CAMERAS = [[7.4, 2.7, 1.1], [5.2, 1.9, .9], [-.6, 1.25, 1.2]];    // [achter de auto, hoogte, kijkhoogte]
function startBeeld() {
  renderer = new THREE.WebGLRenderer({ canvas: $("spel"), antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  cam = new THREE.PerspectiveCamera(68, 1, .1, 1400); na = maakNabewerking(renderer);
  maat(); addEventListener("resize", maat);
}

// Baan kiezen: bouwt de weg en de wereld opnieuw op
let bezig = 0, baanKlaar = false;
async function kiesBaan(naam) {
  const mijn = ++bezig, baan = BANEN[naam], knop = $("start"); baanKlaar = false; knop.disabled = true; knop.textContent = T("laden");
  document.querySelectorAll("#banen button").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === naam));
  toonBaan(baan);
  try {
    zetThema(baan.thema); const hdri = await laadHdri(); const stad = null && await laadModel(`werelden/${baan.wereld}.glb`, b => { if (mijn === bezig) knop.textContent = `${T("mb")} ${(b / 1e6).toFixed(1)} MB`; });
    if (mijn !== bezig) return;
    baanNaam = naam; BAAN = baan; route = bouwBaan(baan); Object.assign(RIJ, baan.rij); maakNotas(); try { localStorage.setItem("djapperally-baan", naam); } catch (e) {}
    const oud = wereld; wereld = maakRallyWereld(route, baan, hdri);
    wereld.scene.environment = hdri.omgeving ||= new THREE.PMREMGenerator(renderer).fromEquirectangular(hdri.licht).texture; if (wagen) wagen.thema(hdri.foto);
    if (oud) oud.scene.traverse(o => { if (o.material && !(wagen && wagen.groep.getObjectById(o.id))) for (const m of [o.material].flat()) for (const k of ["map", "emissiveMap", "roughnessMap"]) if (m[k] && m[k].isCanvasTexture) m[k].dispose(); if (o.geometry && !o.isSprite && ![wagen, spook].some(w => w && w.groep.getObjectById(o.id))) o.geometry.dispose(); });
    if (wagen) wereld.scene.add(wagen.groep); if (spook) wereld.scene.add(spook.groep);
    leesBeste(); menu(); await warmOp(); if (mijn !== bezig) return; baanKlaar = true; const klaar = wagen && wagen.soort === soort; knop.disabled = !klaar; if (klaar) knop.textContent = T("start");
  } catch (e) { console.error(e); if (mijn === bezig) { knop.textContent = T("mislukt"); $("melding").textContent = T("baanFout"); } }
}

// Alles één keer tekenen vóór de start. Anders doet de grafische kaart dat tijdens het rijden, en dan hapert het.
async function warmOp() {
  const s = wereld.scene, stap = Math.max(60, Math.round(route.punten.length / 14)); renderer.compile(s, cam);
  s.traverse(o => { if (o.material) for (const m of [o.material].flat()) for (const k of ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap"]) if (m[k] && m[k].image) renderer.initTexture(m[k]); });
  wereld.warm(true); if (wagen) { wagen.vlammen.forEach(f => f.visible = true); wagen.groep.visible = true; }
  for (let i = 5; i < route.punten.length - 1; i += stap) {
    const q = route.punten[i]; cam.position.copy(q.p).addScaledVector(q.n, 3); cam.up.copy(q.n); cam.lookAt(_b.copy(cam.position).add(q.t)); renderer.render(s, cam);
    await new Promise(k => setTimeout(k, 0));
  }
  wereld.warm(false); if (wagen) wagen.vlammen.forEach(f => f.visible = false);
}

// Auto kiezen: het model wordt pas geladen als je het nodig hebt
const SCHAAL = 1.15;
async function kiesAuto(naam) {
  soort = naam; try { localStorage.setItem("djapperally-auto", naam); } catch (e) {}
  const info = AUTOS[naam], knop = $("start"); knop.disabled = true; knop.textContent = T("laden");
  document.querySelectorAll("#autos button").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === naam)); $("kleuren").hidden = !info.kleuren;
  try {
    const nieuw = await maakAuto(naam, false, b => { if (soort === naam) knop.textContent = `${T("mb")} ${(b / 1e6).toFixed(1)} MB`; });
    if (soort !== naam) return;                              // intussen een andere auto gekozen
    if (wagen) wagen.groep.removeFromParent();
    wagen = nieuw; wagen.groep.scale.setScalar(SCHAAL); wagen.verf(kleur); if (wereld) { wereld.scene.add(wagen.groep); if (baanKlaar) { renderer.compile(wereld.scene, cam); knop.disabled = false; knop.textContent = T("start"); } }
  } catch (e) { console.error(e); if (soort === naam) { knop.textContent = T("mislukt"); $("melding").textContent = T("autoFout"); } }
}
async function haalSpook() {                                 // de ghost rijdt met de auto van je record
  const s = beste && (beste.auto in AUTOS ? beste.auto : "clio"); if (!s || (spook && spook.soort === s)) return;
  try { const n = await maakAuto(s, true); if (spook) spook.groep.removeFromParent(); spook = n; spook.groep.scale.setScalar(SCHAAL); spook.groep.visible = false; wereld.scene.add(spook.groep); } catch (e) { console.error(e); }
}
let kwaliteit = 1.6;
function maat() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, kwaliteit)); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }

let remGloed = 1, rolHoek = 0, helling = 0, duik = 0, vorigeV = 0;
function teken(dt) {
  if (!wereld) return;
  klokTijd += dt; const a = auto, v = a.v.length(), actief = staat === "race" || staat === "klaar", d = f => 1 - Math.exp(-f * dt);
  if (wagen) {
  // Auto: soepel meedraaien, overhellen in bochten en duiken bij het remmen
  zichtOp.lerp(a.op, d(a.lucht ? 6 : 22)).normalize();
  helling += (a.stuur * Math.min(1, v / 40) * .05 - helling) * d(7); duik += (klem((v - vorigeV) / (dt || 1) * -.0011, -.035, .05) - duik) * d(8); vorigeV = v;
  const g = wagen.groep; g.position.copy(a.p).addScaledVector(a.op, -a.klap * .05); g.quaternion.copy(houding(a.voor, zichtOp)); g.rotateZ(helling); g.rotateX(duik);
  rolHoek += v * dt / .39; for (const w of wagen.wielen) { w.rol.rotation.x = rolHoek; if (w.voor) w.as.rotation.y = -a.stuur * .38 * (a.drift ? -.6 : 1); }
  remGloed += ((actief && invoer.rem ? 7 : 1.8) - remGloed) * d(18); wagen.rem(remGloed); wagen.bij(klokTijd, staat === "menu" ? 900 : a.s);
  wagen.vlammen.forEach(f => { f.visible = a.boost > 0 && actief; f.scale.set(1, .7 + Math.random() * .7, 1); });
  }

  // Ghost
  if (spook) spook.groep.visible = false;
  if (spook && beste && (staat === "race" || staat === "aftellen")) {
    const f = tijd / (STAP * OPNAME), i = Math.floor(f) * 7, p = beste.pad;
    if (i + 13 < p.length) {
      const t = f % 1; spook.groep.position.set(p[i], p[i + 1], p[i + 2]).lerp(_a.set(p[i + 7], p[i + 8], p[i + 9]), t);
      spook.groep.quaternion.set(p[i + 3], p[i + 4], p[i + 5], p[i + 6]).normalize().slerp(_q.set(p[i + 10], p[i + 11], p[i + 12], p[i + 13]).normalize(), t);
      spook.groep.visible = tijd > .4 && spook.groep.position.distanceTo(a.p) > 3.5;
    }
  }

  // Rook, sporen en vonken
  if (actief && !a.lucht) {
    const zij = _l.copy(a.voor).cross(a.op).normalize(), slip = a.drift || Math.abs(a.v.dot(zij)) > (a.grind ? 2.5 : 5), los = (a.grind || a.kerb) && v > 6, stof = a.kerb ? THEMA.bermStof : a.grind ? THEMA.stof : "#d8d4cc";
    [-1, 1].forEach((k, w) => {
      const wp = a.p.clone().addScaledVector(zij, k * .97).addScaledVector(a.voor, -1.75).addScaledVector(a.op, .03);
      const dwars = _b.copy(wp).sub(route.punten[klem(Math.round(a.s - 1.7), 0, route.punten.length - 1)].p).dot(F.r) / route.half;
      if (v > 4 && !THEMA.sneeuw && wereld.spiegels.nat(a.s - 1.7, dwars)) {   // door een plas: druppels opzij en omhoog, met wat nevel
        for (let i = 0, m = Math.min(9, dt * v * 7); i < m; i++) wereld.deeltjes.spat(wp.clone().addScaledVector(zij, k * .1), a.v.clone().multiplyScalar(.35 + Math.random() * .3).addScaledVector(zij, k * (1 + Math.random() * v * .11)).addScaledVector(a.op, 1.2 + Math.random() * Math.min(5, v * .14)), Math.random() < .5 ? "#dfe6ea" : "#a9b4ba", .018 + Math.random() * .035, .75);
        if (deeltjesAan && Math.random() < dt * v * 1.2) wereld.rook(wp.clone().addScaledVector(a.op, .2), a.v.clone().multiplyScalar(.4).addScaledVector(zij, k * 1.5).addScaledVector(a.op, 1.5), "#c9d0d4", .8);
      } else if (a.grind && v > 9) for (let i = 0, m = THEMA.sneeuw ? Math.min(6, dt * v * 5) : Math.random() < dt * v * 1.1 ? 1 : 0; i < m; i++) wereld.deeltjes.spat(wp.clone(), a.v.clone().multiplyScalar(.45).addScaledVector(zij, (Math.random() - .5) * 5).addScaledVector(a.op, 1.5 + Math.random() * 3.5), THEMA.steen[Math.random() * 2 | 0], .02 + Math.random() * .025, 1);
      if (los && Math.random() < Math.min(1, dt * v * (slip ? 1.6 : .9) * (THEMA.sneeuw ? 2 * Math.min(1, v / 30) : 1))) wereld.rook(wp.clone().addScaledVector(a.op, .15), a.v.clone().multiplyScalar(.3).add(V3(Math.random() * 3 - 1.5, .8 + Math.random() * 1.6, Math.random() * 3 - 1.5)), stof, (slip ? 1.5 : 1.05) * (THEMA.sneeuw ? 1.9 : 1));
      if (slip || los) { wereld.spoor(w, wp.clone().addScaledVector(zij, -.14), wp.clone().addScaledVector(zij, .14)); if (!los && Math.random() < .3) wereld.rook(wp, a.v.clone().multiplyScalar(.25).addScaledVector(a.op, 1.2), stof, .8); } else wereld.spoor(w, null);
    });
    if (vonk) { for (let i = 0; i < vonk.n; i++) wereld.rook(a.p.clone().addScaledVector(F.r, vonk.k * 1.15).addScaledVector(a.op, .5).addScaledVector(a.voor, Math.random() * 3 - 1.5), a.v.clone().multiplyScalar(.6).add(V3(Math.random() * 6 - 3, 2 + Math.random() * 4, Math.random() * 6 - 3)), "#7d6a42", .5); }
  } else { wereld.spoor(0, null); wereld.spoor(1, null); }
  vonk = null;

  // Camera
  if (staat === "menu") {
    const h = 2.75 + Math.sin(klokTijd * .16) * .4, smal = innerWidth < innerHeight; _a.copy(a.voor).multiplyScalar(Math.cos(h) * -1).addScaledVector(_l.copy(a.voor).cross(a.op), Math.sin(h));
    cam.position.copy(a.p).addScaledVector(_a, smal ? 8.5 : 5.8).addScaledVector(a.op, 1.6); cam.up.set(0, 1, 0); cam.lookAt(_b.copy(a.p).addScaledVector(a.op, smal ? -.8 : .1)); cam.fov = 50;
  } else {
    const [ver0, hoogte0, kijk] = CAMERAS[camSoort], extra = AUTOS[soort].hoog || 0, ver = ver0 + (camSoort < 2 ? extra * 1.4 : 0), hoogte = hoogte0 + extra * .9, motorkap = camSoort === 2, sprong = !camKlaar || motorkap;
    _a.copy(a.voor); if (a.v.dot(a.voor) > 8 && !motorkap) _a.lerp(_b.copy(a.v).normalize(), .45).normalize();
    if (sprong) { camR.copy(a.voor); camOp.copy(a.op); camKlaar = true; } else { camR.lerp(_a, d(a.lucht ? 5 : 11)).normalize(); camOp.lerp(a.op, d(a.lucht ? 2 : F.soort === "looping" ? 16 : 8)).normalize(); }
    const rek = motorkap ? 0 : Math.min(1.5, v * .013) + (a.boost > 0 ? .5 : 0);
    camP.copy(a.p).addScaledVector(camR, -ver - rek).addScaledVector(camOp, hoogte); if (!route.straat && !route.zwevend && camP.y < .6) camP.y = .6;
    if (a.grind && !a.lucht) camP.addScaledVector(camOp, Math.sin(klokTijd * 47) * Math.min(.025, v * .0007));
    if (a.klap > 0) camP.addScaledVector(camOp, Math.sin(klokTijd * 60) * a.klap * .09);
    cam.position.copy(camP); cam.up.copy(camOp); cam.lookAt(_b.copy(a.p).addScaledVector(camR, 7).addScaledVector(camOp, kijk));
    const fov = (innerWidth < innerHeight ? 78 : 62) + Math.min(20, v * .3) + (a.boost > 0 ? 7 : 0); cam.fov += (fov - cam.fov) * d(5);
    if (staat === "intro") {                                 // één toertje: van achter de auto, langs voor, terug naar achter. Een ovaal, zodat we tussen de poten van de boog blijven
      const zacht = x => x * x * (3 - 2 * x), u = klem(intro / START.toer, 0, 1), h = Math.PI * 2 * zacht(u), over = motorkap ? 0 : zacht(klem((u - .8) / .2, 0, 1)), smal = innerWidth < innerHeight;
      _l.copy(a.voor).cross(a.op).normalize(); _a.copy(a.p).addScaledVector(a.voor, -Math.cos(h) * 6.3).addScaledVector(_l, Math.sin(h) * 4.1).addScaledVector(a.op, 1.35 - .55 * Math.cos(h * 2));
      cam.position.copy(_a).lerp(camP, over); _b.copy(a.p).addScaledVector(a.op, .65).lerp(_l.copy(a.p).addScaledVector(camR, 7).addScaledVector(camOp, kijk), over); cam.lookAt(_b);
      cam.fov = (smal ? 82 : 56) * (1 - over) + (smal ? 78 : 62) * over;
    }
  }
  if (wagen) wagen.groep.visible = !(camSoort === 2 && staat !== "menu" && staat !== "intro");
  cam.updateProjectionMatrix();
  // Het schaduwlicht reist mee met de auto
  volgSchaduw(wereld.zon, _b.copy(a.p).addScaledVector(a.voor, 22));
  wereld.bij(klokTijd, dt, cam.position); wereld.deeltjes.bij(klokTijd, dt, cam.position, renderer.domElement.height); wereld.spiegels.teken(renderer, cam, a.s, klokTijd, dt); na.teken(wereld, cam, wagen && wagen.groep, dt, staat !== "menu" && staat !== "intro");
}

// ---------- 5. Bediening ----------
const inTaal = (o, veld) => taal === "en" && o[veld + "EN"] || o[veld];
// Testknoppen in het menu: elk effect kan aan of uit. bouw = de wereld moet opnieuw gebouwd worden
const SCHAKELS = [
  { sleutel: "zacht", naam: "Zachte schaduw", naamEN: "Soft shadows", bouw: true, lees: () => zachtAan, zet: () => zachtAan = !zachtAan },
  { sleutel: "ao", naam: "AO", bouw: true, lees: () => aoAan, zet: () => aoAan = !aoAan },
  { sleutel: "detail", naam: "Oppervlak", naamEN: "Surface", bouw: true, lees: () => detailAan, zet: () => detailAan = !detailAan },
  { sleutel: "sss", naam: "Doorschijnen", naamEN: "Subsurface", bouw: true, lees: () => sssAan, zet: () => sssAan = !sssAan },
  { sleutel: "spiegel", naam: "Spiegeling", naamEN: "Reflections", lees: () => spiegelAan, zet: () => spiegelAan = !spiegelAan },
  { sleutel: "deeltjes", naam: "Deeltjes", naamEN: "Particles", lees: () => deeltjesAan, zet: () => deeltjesAan = !deeltjesAan },
  { sleutel: "stralen", naam: "Lichtstralen", naamEN: "Light shafts", lees: () => stralenAan, zet: () => stralenAan = !stralenAan },
  { sleutel: "onscherp", naam: "Bewegingsonscherpte", naamEN: "Motion blur", lees: () => onscherpAan, zet: () => onscherpAan = !onscherpAan },
  { sleutel: "look", naam: "Kleur:", naamEN: "Colour:", lees: () => look, zet: () => { const l = Object.keys(LOOKS); look = l[(l.indexOf(look) + 1) % l.length]; } },
];
function toonBaan(baan) {
  $("melding").textContent = inTaal(baan, "uitleg");
  $("medailles").innerHTML = [["goud", "#f2c21c"], ["zilver", "#d5dbe0"], ["brons", "#d08a4e"]].map(([n, k]) => `<span><i style="background:${k}"></i>${T(n)} ${tijdTekst(baan.medailles[n])}</span>`).join("");
}
function zetTaal() {                                         // zet alle teksten in de gekozen taal
  document.documentElement.lang = taal; $("naam").textContent = T("naam"); $("taal").textContent = taal === "nl" ? "EN" : "NL";
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = T(e.dataset.t)); $("geluid").textContent = T(geluidAan ? "geluidAan" : "geluidUit");
  if (!$("start").disabled) $("start").textContent = T("start");
  $("banen").hidden = Object.keys(BANEN).length < 2;
  $("banen").innerHTML = Object.entries(BANEN).map(([n, b]) => `<button data-n="${n}" aria-pressed="${n === baanNaam}">${inTaal(b, "naam")}</button>`).join("");
  $("autos").hidden = Object.keys(AUTOS).length < 2; $("autos").innerHTML = Object.entries(AUTOS).map(([n, a]) => `<button data-n="${n}" aria-pressed="${n === soort}">${inTaal(a, "naam")}</button>`).join("");
  $("bron").innerHTML = [].map(a => `<li><a href="${a.bron}">${a.model}</a> ${T("van")} ${a.maker}, <a href="https://creativecommons.org/licenses/${LICENTIES[a.licentie]}/4.0/">${a.licentie}</a> (${taal === "nl" ? "aangepast" : "modified"})</li>`).join("");
  $("ruis").innerHTML = SCHAKELS.map((s, i) => { const w = s.lees(); return `<button data-i="${i}" aria-pressed="${w !== "uit" && w !== false}">${inTaal(s, "naam")} ${typeof w === "string" ? inTaal(LOOKS[w], "naam") : taal === "nl" ? (w ? "aan" : "uit") : (w ? "on" : "off")}</button>`; }).join(""); $("effect").textContent = taal === "nl" ? "Effecten aan of uit" : "Effects on or off";
  toonBaan(BANEN[baanNaam]);
}
$("taal").onclick = () => { taal = taal === "nl" ? "en" : "nl"; try { localStorage.setItem("arcade-taal", taal); } catch (e) {} zetTaal(); };
$("banen").onclick = e => { const b = e.target.closest("button"); if (b && b.dataset.n !== baanNaam) kiesBaan(b.dataset.n); };
$("kleuren").innerHTML = Object.entries(KLEUREN).map(([n, k]) => `<button data-n="${n}" aria-label="${n}" style="background:${k}"></button>`).join("");
function verf(n) { kleur = n; if (wagen) wagen.verf(n); document.querySelectorAll("#kleuren button").forEach(b => b.setAttribute("aria-pressed", b.dataset.n === n)); try { localStorage.setItem("djapperally-kleur", n); } catch (e) {} }
$("kleuren").onclick = e => { const b = e.target.closest("button"); if (b) verf(b.dataset.n); };
$("autos").onclick = e => { const b = e.target.closest("button"); if (b) kiesAuto(b.dataset.n); };
$("ruis").onclick = e => {
  const b = e.target.closest("button"); if (!b || $("start").disabled) return; const s = SCHAKELS[b.dataset.i]; s.zet(); const w = s.lees();
  try { localStorage.setItem("maptest-" + s.sleutel, typeof w === "string" ? w : w ? "aan" : "uit"); } catch (e) {}
  zetTaal(); if (s.bouw) { $("start").disabled = true; $("start").textContent = T("laden"); setTimeout(() => kiesBaan(baanNaam), 40); }
};
$("start").onclick = () => begin(true); $("nogeens").onclick = $("opnieuw").onclick = () => begin();
$("over").onclick = () => { if (staat === "intro") telAf(START.tellen); };
$("anders").onclick = $("naarmenu").onclick = menu;
$("terug").onclick = e => { terugNaarCheckpoint(); e.currentTarget.blur(); };
const wissel = () => { camSoort = (camSoort + 1) % CAMERAS.length; camKlaar = false; }; $("camera").onclick = e => { wissel(); e.currentTarget.blur(); };

const TOETS = { ArrowLeft: "links", KeyA: "links", ArrowRight: "rechts", KeyD: "rechts", ArrowUp: "gas", KeyW: "gas", ArrowDown: "rem", KeyS: "rem", Space: "rem" };
addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const rijdt = staat === "race" || staat === "aftellen" || staat === "intro", opKnop = e.target.closest && e.target.closest("button");
  if (rijdt && TOETS[e.code]) { invoer[TOETS[e.code]] = true; e.preventDefault(); return; }
  if (e.repeat) return;
  if (e.key === "Escape") return menu();
  if (e.key.toLowerCase() === "r" && staat !== "menu") return begin();
  if (e.key.toLowerCase() === "c" && rijdt) return wissel();
  if (e.key.toLowerCase() === "f") { meter = !meter; $("tip").hidden = !meter; return; }
  if (e.key === "Enter" && !opKnop) { e.preventDefault(); if (staat === "menu") begin(true); else if (staat === "intro") telAf(START.tellen); else if (rijdt) terugNaarCheckpoint(); }
});
addEventListener("keyup", e => { if (TOETS[e.code]) invoer[TOETS[e.code]] = false; });
const allesLos = () => { vingers.clear(); for (const k in invoer) invoer[k] = false; };
addEventListener("blur", allesLos); document.addEventListener("visibilitychange", allesLos);
// Knoppen op gsm: we volgen elke vinger, dus je mag van Rem naar Gas schuiven zonder los te laten
const vingers = new Map();
function leesVingers() { for (const b of document.querySelectorAll("#knoppen button")) invoer[b.dataset.k] = [...vingers.values()].includes(b.dataset.k); }
function knopOnder(e) {
  let beste = null, afstand = 26;                            // een beetje naast de knop telt ook
  for (const b of document.querySelectorAll("#knoppen button")) { const r = b.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (d < afstand) { afstand = d; beste = b.dataset.k; } }
  return beste;
}
$("knoppen").addEventListener("pointerdown", e => { e.preventDefault(); if (e.target.releasePointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); vingers.set(e.pointerId, knopOnder(e)); leesVingers(); });
addEventListener("pointermove", e => { if (!vingers.has(e.pointerId)) return; vingers.set(e.pointerId, knopOnder(e)); leesVingers(); });
for (const soortje of ["pointerup", "pointercancel"]) addEventListener(soortje, e => { if (vingers.delete(e.pointerId)) leesVingers(); });
$("knoppen").addEventListener("contextmenu", e => e.preventDefault());

// ---------- 6. Geluid (staat uit tot je het aanzet) ----------
$("geluid").onclick = () => {
  geluidAan = !geluidAan;
  if (geluidAan && !audio) try {
    const x = new (window.AudioContext || window.webkitAudioContext)(), g = x.createGain(), f = x.createBiquadFilter(), o1 = x.createOscillator(), o2 = x.createOscillator();
    o1.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; g.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(x.destination); o1.start(); o2.start();
    const b = x.createBuffer(1, x.sampleRate, x.sampleRate), r = b.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    const maakRuis = (soort, hz) => { const n = x.createBufferSource(), q = x.createBiquadFilter(), v = x.createGain(); n.buffer = b; n.loop = true; q.type = soort; q.frequency.value = hz; v.gain.value = 0; n.connect(q); q.connect(v); v.connect(x.destination); n.start(); return v; };
    audio = { x, g, f, o1, o2, wind: maakRuis("bandpass", 700), band: maakRuis("bandpass", 2300) };
  } catch (e) { geluidAan = false; }
  if (audio) audio.x.resume();
  $("geluid").textContent = T(geluidAan ? "geluidAan" : "geluidUit"); $("geluid").setAttribute("aria-pressed", geluidAan); $("geluid").blur();
};
function geluidKlap(k) { if (!audio || !geluidAan) return; const o = audio.x.createOscillator(), g = audio.x.createGain(), t = audio.x.currentTime; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(35, t + .2); g.gain.setValueAtTime(.3 * k, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); g.connect(audio.x.destination); o.start(); o.stop(t + .26); }
function piepje(hz, duur) { if (!audio || !geluidAan) return; const o = audio.x.createOscillator(), g = audio.x.createGain(), t = audio.x.currentTime; o.frequency.value = hz; g.gain.setValueAtTime(.12, t); g.gain.setValueAtTime(.12, t + duur * .8); g.gain.linearRampToValueAtTime(.0001, t + duur); o.connect(g); g.connect(audio.x.destination); o.start(); o.stop(t + duur); }
function motor() {
  if (!audio) return;
  const t = audio.x.currentTime, v = auto.v.length() / RIJ.top, w = staat === "aftellen" && invoer.gas ? .8 + Math.sin(t * 9) * .12 : v * 4.6,       // gas geven op de startlijn: de motor brult al
     toon = 50 + (w % 1) * 48 + w * 13 + (auto.lucht ? 25 : 0), aan = geluidAan && staat !== "menu" && !document.hidden ? 1 : 0;
  audio.o1.frequency.setTargetAtTime(toon, t, .04); audio.o2.frequency.setTargetAtTime(toon / 2, t, .04); audio.f.frequency.setTargetAtTime(380 + w * 210, t, .05);
  audio.g.gain.setTargetAtTime(aan * (invoer.gas ? .075 : .045), t, .05); audio.wind.gain.setTargetAtTime(aan * v * v * .05, t, .1); audio.band.gain.setTargetAtTime(aan * (!auto.lucht && (auto.drift || auto.kerb) ? .06 : 0), t, .04);
}

// ---------- 7. De lus ----------
// Het rijden rekent 120 keer per seconde, maar elk scherm toont een ander aantal beelden (60, 144, 165 …).
// Daarom tekenen we de auto telkens precies tussen de vorige en de nieuwe plaats. Zo schokt het beeld niet.
const oud = { p: V3(), voor: V3(), op: V3(), tijd: 0 }, nieuw = { p: V3(), voor: V3(), op: V3() };
function onthoud() { oud.p.copy(auto.p); oud.voor.copy(auto.voor); oud.op.copy(auto.op); oud.tijd = tijd; }
function tussenbeeld(deel, tekenen) {
  if (oud.p.distanceTo(auto.p) > 3) return tekenen();        // net verplaatst (herstart of checkpoint)
  const t = tijd; for (const k of ["p", "voor", "op"]) { nieuw[k].copy(auto[k]); auto[k].copy(oud[k]).lerp(nieuw[k], deel); if (k !== "p") auto[k].normalize(); }
  tijd = oud.tijd + (t - oud.tijd) * deel;
  try { tekenen(); } finally { for (const k in nieuw) auto[k].copy(nieuw[k]); tijd = t; }
}
let meter = false, mBeelden = 0, mTijd = 0, mTraagst = 0;     // toets F: toont beelden per seconde
let vorig = 0, over = 0, traag = 0, gemeten = 0;
function lus(nu) {
  const dt = Math.min(.1, (nu - vorig) / 1000 || 0); vorig = nu; over += dt;
  while (over >= STAP) { onthoud(); stap(); over -= STAP; }
  tussenbeeld(over / STAP, () => teken(dt)); motor(); toonNota();
  if (staat !== "menu") { $("tijd").textContent = tijdTekst(tijd); $("snel").firstChild.textContent = Math.round(auto.v.length() * 3.6); }
  if (meter) { mBeelden++; mTijd += dt; mTraagst = Math.max(mTraagst, dt); if (mTijd >= 1) { $("tip").textContent = `${Math.round(mBeelden / mTijd)} fps · ${Math.round(mTraagst * 1000)} ms · ${renderer.domElement.width}×${renderer.domElement.height}`; mBeelden = mTijd = mTraagst = 0; } }
  // Hapert het? Dan gaat de beeldkwaliteit vanzelf omlaag
  if (staat === "race" && dt < .1) { traag += dt; if (++gemeten === 90) { if (traag / 90 > .024) { if (kwaliteit > .8) { kwaliteit *= .75; maat(); } else if (na.aan) na.mag = false; else if (wereld.spiegels.mag) wereld.spiegels.mag = false; else if (wereld.zon.castShadow) wereld.zon.castShadow = false; } traag = gemeten = 0; } }
  requestAnimationFrame(lus);
}
try { zetTaal(); startBeeld(); verf(kleur); kiesBaan(baanNaam); kiesAuto(soort); requestAnimationFrame(lus); }
catch (e) { console.error(e); scherm("menu"); $("melding").textContent = T("geen3d"); $("start").disabled = true; }
