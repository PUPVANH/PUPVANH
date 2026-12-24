// basis.js: de tafel, pushers, puck, camera en lichtshow voor straat, strand, speelhal en lapland.
// Elk veld geeft zijn eigen THEMA (kleuren), vlak (tekening op de tafel) en decor (alles errond) mee.
import * as T from 'three';
import { versier, maakEffect } from './mallets.js';


export default async function bouw({ THEMA, vlak: tekenVlak, decor: maakDecor }) {
const E = V.breed / 100, F = V.lang / 100, HK = V.hoek / 100, GD = V.doel / 100;
/* ---------- hulpjes ---------- */
const maak = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); return k; };
const tex = (k, rx = 1, ry = 1, kleur = true) => { const t = new T.CanvasTexture(k); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (kleur) t.colorSpace = T.SRGBColorSpace; return t; };
let zaad = 7; const kans = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
const std = (o) => new T.MeshStandardMaterial(o);
const houtDoek = maak(512, 512, (x, w, h) => { x.fillStyle = '#8d8d8d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const y = kans() * h, l = 80 + kans() * 430; x.strokeStyle = kans() < .5 ? `rgba(0,0,0,${kans() * .2})` : `rgba(255,255,255,${kans() * .13})`; x.lineWidth = 1 + kans() * 2; const a = kans() * w - 60; x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + l / 3, y + 4, a + l / 2, y - 4, a + l, y); x.stroke(); } for (let i = 0; i < 4; i++) { x.fillStyle = '#0009'; x.fillRect(0, i * 128, w, 3); } });
const gloedDoek = maak(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#fff8'); g.addColorStop(.6, '#fff2'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), gloedTex = tex(gloedDoek);
const vlamTex = tex(maak(96, 160, x => { const g = x.createRadialGradient(48, 118, 4, 48, 100, 78); g.addColorStop(0, '#fffbe0'); g.addColorStop(.28, '#ffd257'); g.addColorStop(.6, '#ff7a1ccc'); g.addColorStop(1, '#ff300000'); x.fillStyle = g; x.beginPath(); x.moveTo(50, 2); x.bezierCurveTo(56, 50, 92, 82, 82, 124); x.bezierCurveTo(74, 160, 22, 160, 14, 124); x.bezierCurveTo(6, 84, 44, 60, 50, 2); x.fill(); }));
/* ---------- toneel en licht ---------- */
const doek = $('doek'), r3 = new T.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
r3.toneMapping = T.ACESFilmicToneMapping; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap;
const LI = THEMA.licht, toneel = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .3, 260); toneel.fog = new T.Fog(...THEMA.mist);
{ const o = new T.Scene(), p = (kl, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(kl).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); };
  o.background = new T.Color(LI.omgeving[0]); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; p(LI.omgeving[1 + i % 2], LI.omgeving[3], Math.cos(a) * 9, 2.4, Math.sin(a) * 9, 1.2, 1.6); } p(LI.omgeving[1], 1.2, 2, 10, -3, 7, 7);
  toneel.environment = new T.PMREMGenerator(r3).fromScene(o, .03).texture; }
const hemel = new T.HemisphereLight(...LI.hemel), spot = new T.SpotLight(LI.spot[0], LI.spot[1], 60, .62, .55, 2), zon = new T.DirectionalLight(LI.zon[0], LI.zon[1]); spot.position.set(-5, 19, 5); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0006; spot.shadow.normalBias = .03; spot.shadow.camera.near = 8; spot.shadow.camera.far = 32; zon.position.set(...LI.zon.slice(2)); toneel.add(hemel, spot, spot.target, zon);
const zet = (geo, mat, x = 0, y = 0, z = 0, ouder = toneel) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); ouder.add(m); return m; };
const gloei = (kleur, x, y, z, s) => { const p = new T.Sprite(new T.SpriteMaterial({ map: gloedTex, color: kleur, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); p.position.set(x, y, z); p.scale.set(s, s, 1); toneel.add(p); return p; };
const M = { hout: THEMA.railMat ? new T.MeshPhysicalMaterial(THEMA.railMat) : std({ color: THEMA.hout, map: tex(houtDoek), roughness: .6 }), goud: std({ color: THEMA.goud, metalness: THEMA.goudMetaal ?? 1, roughness: .28 }), steen: std({ color: THEMA.steen, roughness: .9 }), zwart: new T.MeshBasicMaterial({ color: '#050608' }) };
/* ---------- de tafel ---------- */
function omtrek(p, m, gat) {                         // afgeronde rechthoek, m = zoveel groter, gat = met de doelopeningen erin
  const e = E + m, f = F + m, h = HK + m, q = Math.PI / 2; p.moveTo(-e + h, -f); if (gat) { p.lineTo(-GD, -f); p.lineTo(-GD, -f - .5); p.lineTo(GD, -f - .5); p.lineTo(GD, -f); }
  p.lineTo(e - h, -f); p.absarc(e - h, -f + h, h, -q, 0, false); p.lineTo(e, f - h); p.absarc(e - h, f - h, h, 0, q, false); if (gat) { p.lineTo(GD, f); p.lineTo(GD, f + .5); p.lineTo(-GD, f + .5); p.lineTo(-GD, f); }
  p.lineTo(-e + h, f); p.absarc(-e + h, f - h, h, q, 2 * q, false); p.lineTo(-e, -f + h); p.absarc(-e + h, -f + h, h, 2 * q, 3 * q, false); return p;
}
const plat = (vorm, diep, mat, y, bevel = 0) => { const g = new T.ExtrudeGeometry(vorm, { depth: diep, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }); g.rotateX(-Math.PI / 2); const m = zet(g, mat, 0, y, 0); m.castShadow = m.receiveShadow = true; return m; };
const vlakDoek = maak(1024, 1740, (x, w, h) => tekenVlak(x, w, h, kans, w / (E * 2)));
const ruw = maak(512, 870, (x, w, h) => { x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const a = kans() * w, b = kans() * h, s = 20 + kans() * 90, g = x.createRadialGradient(a, b, 0, a, b, s), k = kans() < .5 ? '0,0,0' : '255,255,255'; g.addColorStop(0, `rgba(${k},.12)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(a - s, b - s, s * 2, s * 2); } for (let i = 0; i < 260; i++) { x.strokeStyle = '#ffffff30'; const a = kans() * w, b = kans() * h, q = kans() * 7, l = 20 + kans() * 90; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l); x.stroke(); } });
const vlakGeo = new T.ShapeGeometry(omtrek(new T.Shape(), 0), 20); { const p = vlakGeo.attributes.position, u = vlakGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + E) / (2 * E), (p.getY(i) + F) / (2 * F)); vlakGeo.rotateX(-Math.PI / 2); }
const vlakMat = new T.MeshPhysicalMaterial({ map: tex(vlakDoek), roughnessMap: tex(ruw, 1, 1, false), roughness: .85, clearcoat: .8, clearcoatRoughness: .16, transparent: true, opacity: .88 });
const vlak = zet(vlakGeo, vlakMat); vlak.receiveShadow = true; vlak.renderOrder = 1; zet(new T.BoxGeometry(E * 2 + 1, .1, F * 2 + 1.1), M.zwart, 0, -1.1, 0);
const railVorm = omtrek(new T.Shape(), .85); railVorm.holes.push(omtrek(new T.Path(), 0, true)); plat(railVorm, 1.3, M.hout, -1, .05);
const ring = (a, b, y, d, mat) => { const s = omtrek(new T.Shape(), a); s.holes.push(omtrek(new T.Path(), b)); return plat(s, d, mat, y, .02); };
ring(.9, .72, .3, .1, M.goud); ring(1.0, .8, -.75, .16, M.goud); ring(1.35, .3, -1.6, .6, M.steen); ring(1.9, .3, -2.1, .5, M.steen);
// lichtlijn langs de binnenrand, links en rechts, onderbroken aan de doelen
const lijnMat = new T.MeshBasicMaterial({ color: THEMA.gloed }), lijnKleur = new T.Color(THEMA.gloed);
for (const k of [-1, 1]) { const p = [], e = E + .04, f = F + .04, h = HK; p.push([GD + .12, -f]); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 20; p.push([e - h + Math.cos(a) * h, -f + h + Math.sin(a) * h]); } for (let i = 0; i <= 10; i++) { const a = i * Math.PI / 20; p.push([e - h + Math.cos(a) * h, f - h + Math.sin(a) * h]); } p.push([GD + .12, f]); zet(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x * k, .33, z)), false, 'catmullrom', .02), 160, .035, 6), lijnMat); }
// gouden doelpoortjes
for (const k of [-1, 1]) { const b = zet(new T.BoxGeometry(GD * 2 + .5, .16, .5), M.goud, 0, .5, k * (F + .35)); b.castShadow = true; for (const s of [-1, 1]) { const p = zet(new T.CylinderGeometry(.13, .16, .62, 16), M.goud, s * (GD + .15), .3, k * (F + .16)); p.castShadow = true; zet(new T.SphereGeometry(.17, 16, 12), M.goud, s * (GD + .15), .66, k * (F + .16)); } }
// lampen in de rand
const LAMPEN = [[-1, 5.4], [1, 5.4], [-1, 2.7], [1, 2.7], [-1, 0], [1, 0], [-1, -2.7], [1, -2.7], [-1, -5.4], [1, -5.4]].map(([s, z]) => [s * (E + .4), z, 0]).concat([[-2.4, F + .4, 1], [2.4, F + .4, 1], [-2.4, -F - .4, 1], [2.4, -F - .4, 1]]).sort((a, b) => b[1] - a[1]);
const lampen = LAMPEN.map(([x, z, dwars]) => {
  const g = new T.CapsuleGeometry(.075, Math.abs(z) < .1 ? 1.5 : .75, 4, 10); g.rotateX(Math.PI / 2); if (dwars) g.rotateY(Math.PI / 2); const mat = new T.MeshBasicMaterial({ color: '#fff' }); zet(g, mat, x, .39, z);
  const vl = new T.Mesh(new T.PlaneGeometry(3.6, 3.6), new T.MeshBasicMaterial({ map: gloedTex, color: THEMA.gloed, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); vl.rotation.x = -Math.PI / 2; vl.position.set(klem(x, -E + .75, E - .75), .012, klem(z, -F + .75, F - .75)); vl.renderOrder = 2; toneel.add(vl);
  return { mat, vl, halo: gloei(THEMA.gloed, x, .5, z, 1.6), x, z, flits: 0 };
});

/* ---------- pushers en puck ---------- */
const draai = (p, mat) => new T.Mesh(new T.LatheGeometry(p.map(a => new T.Vector2(...a)), 48), mat);
function pusher(kleur, metaal, licht = '#000') {
  const g = new T.Group(), r = R / 100, lak = new T.MeshPhysicalMaterial({ color: kleur, roughness: .35, metalness: .25, clearcoat: 1, clearcoatRoughness: .08 }), met = std({ color: metaal, metalness: 1, roughness: .22, emissive: licht, emissiveIntensity: 1.6 });
  g.add(draai([[0, .02], [r - .03, .02], [r, .06], [r, .17], [r - .03, .22], [r - .1, .23], [r - .14, .19], [r - .17, .12], [.24, .1], [.2, .13]], lak)); g.add(draai([[r - .005, .08], [r + .008, .1], [r + .008, .14], [r - .005, .16]], met));
  g.add(draai([[.25, .1], [.21, .16], [.165, .28], [.16, .4], [.2, .5], [.215, .58], [.19, .67], [.12, .73], [0, .75]], lak)); g.add(draai([[.165, .36], [.19, .38], [.19, .43], [.165, .45]], met)); g.add(draai([[.1, .735], [.09, .77], [0, .785]], met));
  g.traverse(m => { m.castShadow = true; }); return g;
}
const P1 = pusher(THEMA.jij, '#ffffff'), P2 = pusher(BOT.kleur, BOT.metaal, BOT.gloed), PK = new T.Group(); { const r = PR / 100; PK.add(draai([[0, .02], [r - .03, .02], [r, .05], [r, .11], [r - .03, .14], [r - .08, .14], [r - .1, .125], [0, .125]], std({ color: THEMA.puck || '#efe6d2', roughness: .4 })), draai([[r - .1, .13], [r - .09, .145], [r - .17, .145], [r - .16, .13]], M.goud)); PK.children.forEach(m => { m.castShadow = true; }); }
versier(T, P2, BOT.soort);
const kopie = [P1, P2, PK].map(p => { const k = p.clone(true); k.scale.y = -1; k.traverse(m => { m.castShadow = false; if (m.material) { m.material = m.material.clone(); m.material.side = T.BackSide; } }); toneel.add(p, k); return k; });
const onder = [THEMA.jij, THEMA.hij, '#ffe9b0'].map((kl, i) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: gloedTex, color: kl, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(i < 2 ? 2.3 : 1.5); m.renderOrder = 2; toneel.add(m); return m; });
const spoor = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(onder[2].geometry, onder[2].material.clone()); m.rotation.x = -Math.PI / 2; m.scale.setScalar(.25 + i * .045); m.renderOrder = 2; toneel.add(m); return { m, x: 0, z: 0 }; });

/* ---------- letters op het veld en vonken ---------- */
const letterDoek = maak(1024, 1740, () => {}), letterTex = tex(letterDoek), letters = new T.Mesh(new T.PlaneGeometry(E * 2, F * 2), new T.MeshBasicMaterial({ map: letterTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); letters.rotation.x = -Math.PI / 2; letters.position.y = .03; letters.renderOrder = 4; toneel.add(letters); let letterStand = '';
function projecteer(s, regels) { if (s === letterStand) return; letterStand = s; const x = letterDoek.getContext('2d'); x.clearRect(0, 0, 1024, 1740); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, y, m, kl] of regels) { x.font = `${KOP[LEVEL.kop][2]} ${m}px ${KOP[LEVEL.kop][1]}`; x.fillStyle = x.shadowColor = kl; x.shadowBlur = 40; x.fillText(t, 512, y, 940); } letterTex.needsUpdate = true; }
const NV = 420, vp = new Float32Array(NV * 3), vk = new Float32Array(NV * 3), vonk = Array.from({ length: NV }, () => ({ l: 0, d: 1, x: 0, y: -99, z: 0, a: 0, b: 0, c: 0, r: 1, g: 1, bl: 1, zw: 9 })), vg = new T.BufferGeometry(); vg.setAttribute('position', new T.BufferAttribute(vp, 3)); vg.setAttribute('color', new T.BufferAttribute(vk, 3)); const vm = new T.Points(vg, new T.PointsMaterial({ size: .2, map: gloedTex, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); vm.frustumCulled = false; toneel.add(vm); let vi = 0;
function spat(x, y, z, n, kl, kracht, omhoog, zw = 9) { const q = new T.Color(kl); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = Math.random() * kracht; Object.assign(vonk[vi = (vi + 1) % NV], { x, y, z, a: Math.cos(a) * s, c: Math.sin(a) * s, b: Math.random() * omhoog, l: .4 + Math.random() * .9, d: 1.1, r: q.r, g: q.g, bl: q.b, zw }); } }


/* ---------- gereedschap voor het decor ---------- */
const hulp = new T.Object3D(), veel = (geo, mat, lijst, f) => { const m = new T.InstancedMesh(geo, mat, lijst.length); lijst.forEach((p, i) => { hulp.position.set(p.x || 0, p.y || 0, p.z || 0); hulp.rotation.set(0, p.hoek || 0, 0); hulp.scale.setScalar(p.s || 1); f && f(hulp, p, i); hulp.updateMatrix(); m.setMatrixAt(i, hulp.matrix); }); m.frustumCulled = false; toneel.add(m); return m; };
const vast = delen => { const p = [], n = [], k = [], u = [], c = new T.Color(); for (const [g0, kl, x = 0, y = 0, z = 0, d = [0, 0, 0]] of delen) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...d)).setPosition(x, y, z)), a = g.attributes.position; p.push(...a.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); for (let i = 0; i < a.count; i++) { c.set(typeof kl === 'function' ? kl(a.getX(i), a.getY(i), a.getZ(i)) : kl); k.push(c.r, c.g, c.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g; };      // plakt vormen aan elkaar tot 1 voorwerp
let bordStand = ''; const bordDoek = maak(1024, 384, () => {}), bordTex = tex(bordDoek), bord = (br, x, y, z, hoek = 0) => { const m = zet(new T.PlaneGeometry(br, br * .375), new T.MeshBasicMaterial({ map: bordTex, fog: false }), x, y, z); m.rotation.y = hoek; return m; };
function scorebord() {
  const k = Math.ceil(klok), t = klok > 0 ? '0:' + String(k).padStart(2, '0') : 'gold', s = [jij.punten, hij.punten, t].join(); if (s === bordStand) return; bordStand = s; const x = bordDoek.getContext('2d'); x.shadowBlur = 0; x.fillStyle = THEMA.bord || '#0a0d16'; x.fillRect(0, 0, 1024, 384); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [w, px, y, m, kl] of [['You', 190, 70, 62, THEMA.jijTekst || THEMA.jij], [BOT.naam, 800, 70, 62, THEMA.hijTekst || THEMA.hij], [jij.punten, 190, 235, 220, THEMA.jijTekst || THEMA.jij], [hij.punten, 820, 235, 220, THEMA.hijTekst || THEMA.hij], [t, 506, 225, 115, '#ffffff']]) { x.font = `${KOP[LEVEL.kop][2]} ${m}px ${KOP[LEVEL.kop][1]}`; x.fillStyle = x.shadowColor = kl; x.shadowBlur = 18; x.fillText(w, px, y, 400); } bordTex.needsUpdate = true;
}
const kit = { T, toneel, r3, cam, maak, tex, std, kans, zet, gloei, gloedTex, vlamTex, houtDoek, veel, vast, bord, spat, M, THEMA, E, F, vlakGeo, lampen }, D = maakDecor(kit);

/* ---------- elk beeld ---------- */
let W = 0, H = 0, scherpte = Math.min(2, devicePixelRatio || 1), spelPos = new T.Vector3(), spelDoel = new T.Vector3(); const hoeken = [[-E - .95, F + .95], [E + .95, F + .95], [-E - .95, -F - .95], [E + .95, -F - .95]].map(([x, z]) => new T.Vector3(x, .3, z)), proef = new T.Vector3();
function maat() {                                    // zet de camera zo dicht mogelijk terwijl de hele tafel in beeld blijft
  W = doek.clientWidth; H = doek.clientHeight; r3.setPixelRatio(scherpte); r3.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  const helling = T.MathUtils.degToRad(klem(66 - (W / H - .5) * 17, 50, 66)), boven = 1 - 2 * 66 / H, onderk = -1 + 2 * 14 / H; let d = 24, z = 0;
  for (let i = 0; i < 40; i++) { cam.position.set(0, Math.sin(helling) * d, z + Math.cos(helling) * d); cam.lookAt(0, 0, z); cam.updateMatrixWorld(); let mx = 0, hi = -9, lo = 9; for (const h of hoeken) { proef.copy(h).project(cam); mx = Math.max(mx, Math.abs(proef.x)); hi = Math.max(hi, proef.y); lo = Math.min(lo, proef.y); } const k = Math.max(mx / .985, (hi - lo) / (boven - onderk)); d *= 1 + (k - 1) * .7; z += ((boven + onderk) / 2 - (hi + lo) / 2) * d * .25; }
  spelPos.copy(cam.position); spelDoel.set(0, 0, z);
}
const punten = a => a.map(p => new T.Vector3(...p)).concat(new T.Vector3()), vlucht = new T.CatmullRomCurve3(punten(D.vlucht)), kijk = new T.CatmullRomCurve3(punten(D.kijk)), oog = new T.Vector3(), blik = new T.Vector3(), WIT = new T.Color('#fff'), tT = THEMA.jijTekst || THEMA.jij, hT = THEMA.hijTekst || THEMA.hij;
let dimmen = 1;
let effect = null;
function teken(dt) {
  const show = fase === 'show', s = sinds, goalNu = fase === 'goal', g = goalNu ? 1 - zacht((s - 1.4) / .6) : 0, eigen = scoorder === jij;
  for (const e of gebeurd) {
    D.gebeurt?.(e, eigen); if (e.soort === 'fakkel') continue;
    if (e.soort === 'lamp') lampen[e.x].flits = 1; else if (e.soort === 'tel' || e.soort === 'start') lampen.forEach(l => { l.flits = 1; }); else if (e.soort === 'goal') spat(e.x / 100, .3, e.y / 100, 110, eigen ? tT : hT, 3.4, 9);
    else { spat(e.x / 100, .15, e.y / 100, 3 + e.kracht * 14, e.soort === 'hij' ? hT : THEMA.vonk || tT, 1 + e.kracht * 3, 3); if (e.soort !== 'jij' && e.soort !== 'hij') { let b = lampen[0], bd = 1e9; for (const l of lampen) { const d = Math.hypot(l.x - e.x / 100, l.z - e.y / 100); if (d < bd) { bd = d; b = l; } } b.flits = Math.max(b.flits, .4 + e.kracht * .6); } }
  } gebeurd.length = 0;
  const donker = THEMA.donker ?? .3, basis = show ? donker + (1 - donker) * (D.helder ? D.helder(s) : zacht((s - SHOW.tellen + .3) / 1.4)) : 1 - .45 * g * (1 - donker); dimmen += (basis - dimmen) * (show && s < .1 ? 1 : Math.min(1, dt * 14));
  hemel.intensity = LI.hemel[2] * dimmen; spot.intensity = LI.spot[1] * dimmen; zon.intensity = LI.zon[1] * dimmen; toneel.environmentIntensity = .15 + .6 * dimmen;
  const teamKleur = goalNu ? (eigen ? tT : hT) : THEMA.gloed;
  lampen.forEach((l, i) => { l.flits = Math.max(0, l.flits - dt * 2.2); let a = show ? +(s > SHOW.lampen + i * SHOW.lampStap) : 1; if (goalNu) a = rustig ? .8 : 1 - g * .85 * (.5 + .5 * Math.sin(s * 9 - i * .9)); const h = a * .8 + l.flits * .9; l.mat.color.set(teamKleur).lerp(WIT, .45).multiplyScalar(.08 + h * 1.5); l.vl.material.color.set(teamKleur); l.vl.material.opacity = h * (THEMA.plasje ?? .3); l.halo.material.color.set(teamKleur); l.halo.material.opacity = h * (THEMA.plasje ?? .3) * 1.6; });
  lijnMat.color.copy(lijnKleur.set(teamKleur)).multiplyScalar(show ? .05 + 1.1 * zacht((s - SHOW.lampen) / 1.1) : 1.1);
  const val = goalNu ? Math.min(1.4, s * s * 14) : 0, uitY = goalNu ? klem(puck.y + puck.vy * Math.min(s, .12), -V.lang - 26, V.lang + 26) : puck.y, zicht = show ? zacht((s - SHOW.namen + .3) / .5) : 1;
  [[P1, jij], [P2, hij], [PK, puck]].forEach(([p, o], i) => { const y = (show ? (1 - zicht) * 3 : 0) - (i === 2 ? val : 0); p.visible = zicht > 0; p.position.set(o.x / 100, y, (i === 2 ? uitY : o.y) / 100); if (i < 2) { p.rotation.z = klem(-o.vx * .00005, -.08, .08); p.rotation.x = klem(o.vy * .00005, -.08, .08); } else p.rotation.y += dt * 3; kopie[i].position.set(p.position.x, -Math.max(0, y), p.position.z); kopie[i].visible = zicht > 0 && (i < 2 || !goalNu); onder[i].position.set(p.position.x, .014, p.position.z); onder[i].material.opacity = zicht * (i < 2 ? .42 : goalNu ? 0 : .4) * (THEMA.plasje ?? .3) / .3; });
  if (fase === 'spel') { const q = spoor.shift(); q.x = puck.x / 100; q.z = puck.y / 100; spoor.push(q); } spoor.forEach((q, i) => { q.m.position.set(q.x, .016, q.z); q.m.scale.setScalar(.25 + i * .045); q.m.material.opacity = fase === 'spel' && sinds > .3 ? i / 14 * .3 : 0; });
  let zl = 0; const tl = Math.floor((s - SHOW.tellen) / SHOW.tik), tr = (s - SHOW.tellen) / SHOW.tik - tl;
  if (show && s >= SHOW.tellen && tl < 3) { projecteer('t' + tl, [[3 - tl, 880, 800, '#ffffff']]); zl = 1 - tr * tr; letters.scale.setScalar(1.12 - .25 * tr); } else if (show && s > SHOW.namen) { projecteer('n', [['You', 1270, 330, tT], [BOT.naam, 520, 230, hT]]); zl = zacht((s - SHOW.namen) / .3) * (1 - zacht((s - SHOW.tellen + .3) / .3)); letters.scale.setScalar(1); } else if (goalNu) { projecteer('g' + eigen, [['Goal!', 880, 400, eigen ? tT : hT]]); zl = zacht(s / .12) * (1 - zacht((s - 1.5) / .4)); letters.scale.setScalar(1.2 - .2 * zacht(s / .2)); } else if (fase === 'spel' && klok <= 0) { projecteer('goud', [['Golden goal', 880, 170, '#ffd98a']]); zl = .45; letters.scale.setScalar(1); }
  letters.visible = zl > .01; letters.material.opacity = zl;
  (effect ??= maakEffect(T, toneel, spat, P1, onder[0]))(dt);
  for (let i = 0; i < NV; i++) { const v = vonk[i]; if (v.l > 0) { v.l -= dt; v.b -= v.zw * dt; v.x += v.a * dt; v.y += v.b * dt; v.z += v.c * dt; if (v.y < .03 && v.zw > 0 && Math.abs(v.x) < E && Math.abs(v.z) < F) { v.y = .03; v.b *= -.4; } } const h = v.l > 0 ? v.l / v.d : 0; vp[i * 3] = v.x; vp[i * 3 + 1] = h ? v.y : -99; vp[i * 3 + 2] = v.z; vk[i * 3] = v.r * h * 1.6; vk[i * 3 + 1] = v.g * h * 1.6; vk[i * 3 + 2] = v.bl * h * 1.6; } vg.attributes.position.needsUpdate = vg.attributes.color.needsUpdate = true;
  scorebord();
  if (show && !rustig) { const n = vlucht.points.length - 1; vlucht.points[n].copy(spelPos); kijk.points[n].copy(spelDoel); const t = zacht(s / (SHOW.tellen + .1)); vlucht.getPoint(t, oog); kijk.getPoint(t, blik); } else { oog.copy(spelPos); blik.copy(spelDoel); if (!rustig && schud) { oog.x += Math.sin(tijd * 83) * .08 * schud; oog.y += Math.cos(tijd * 71) * .08 * schud; } }
  cam.position.copy(oog); cam.lookAt(blik); D.teken?.({ dt, s, show, goalNu, g, eigen, dimmen, teamKleur, t: rustig ? 0 : tijd }); r3.render(toneel, cam);
}

/* ---------- lus en bediening ---------- */
let vorige = 0, rest = 0, trage = 0, beelden = 0;
function lus(nu) {
  const echt = Math.min(.05, (nu - vorige) / 1000 || 0), dt = echt * (fase === 'goal' && sinds < .35 && !rustig ? .35 : 1); vorige = nu; rest += dt; while (rest > 1 / 120) { stap(1 / 120); rest -= 1 / 120; }
  // te traag toestel? dan automatisch wat minder scherp, zonder dat de speler iets moet instellen
  if (++beelden > 30) { trage += echt > .021 ? 1 : 0; if (beelden > 120) { if (trage > 40 && scherpte > .8) { scherpte = Math.max(.8, scherpte * .8); maat(); } beelden = 31; trage = 0; } }
  bordHtml(); teken(dt); requestAnimationFrame(lus);
}
function bordHtml() { const k = Math.ceil(klok); $('klok').textContent = klok > 0 ? '0:' + String(k).padStart(2, '0') : 'Gold'; $('pj').textContent = jij.punten; $('ph').textContent = hij.punten; }
const straal = new T.Raycaster(), grondvlak = new T.Plane(new T.Vector3(0, 1, 0), -.1), punt = new T.Vector3(), muis = new T.Vector2(); let vinger = null;
function volg(e) { muis.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); straal.setFromCamera(muis, cam); if (straal.ray.intersectPlane(grondvlak, punt)) { jij.dx = punt.x * 100; jij.dy = punt.z * 100 - (e.pointerType === 'touch' ? 80 : 0); } }      // op gsm blijft de pusher net boven je vinger
$('spel').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); if (fase === 'show') return; vinger = e.pointerId; volg(e); });
$('spel').addEventListener('pointermove', e => { if (fase !== 'show' && (e.pointerId === vinger || e.pointerType === 'mouse')) volg(e); });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => { vinger = null; });
$('spel').addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { toetsen[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); }); addEventListener('keyup', e => { toetsen[e.key] = false; }); addEventListener('blur', () => { for (const k in toetsen) toetsen[k] = false; });
$('start').onclick = () => { knop(); document.activeElement.blur(); }; $('nog').onclick = () => { begin(); document.activeElement.blur(); }; $('sla').onclick = () => { sinds = SHOWDUUR; telF = AANTAL_FAKKELS; tel = AANTAL_LAMPEN + 3; };
$('geluid').onclick = () => { geluid = !geluid; $('geluid').textContent = geluid ? 'Sound on' : 'Sound off'; document.activeElement.blur(); };
$('wie').textContent = BOT.naam; new ResizeObserver(maat).observe(doek); maat();
try { await Promise.race([document.fonts.load(`${KOP[LEVEL.kop][2]} 60px ${KOP[LEVEL.kop][1]}`, 'Jij'), new Promise(r => setTimeout(r, 2500))]); } catch {}
bordStand = ''; naar('menu'); window.proef = { teken, bordHtml, r3 }; requestAnimationFrame(lus);
}
