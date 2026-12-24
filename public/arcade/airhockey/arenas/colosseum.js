// colosseum.js: alles wat je ziet (3D met three.js). Maten: 1 = 100 speleenheden.
import * as T from 'three';
import { versier, maakEffect } from '../mallets.js';


/* ============================================================
   1. HET THEMA: andere kleuren of een ander speelvlak = een ander thema
   ============================================================ */
const THEMA = {
  vlak: null,                      // eigen beeld als speelvlak, bv. 'vlak.webp' (recht van boven). null = getekend door de code
  veld: '#0f2f2b', veldDonker: '#061512', lijn: '#f3dfb0', goud: '#c98f3c', gloed: '#ffb04a',
  hout: '#e6d2ae', steen: '#b99a6e', grond: '#c4a273', doek1: '#8c1c14', doek2: '#d9b06a',
  jij: MIJN.kleur, hij: LEVEL.stijl[0], lucht: ['#1d2550', '#8a3f4a', '#ff9a4a'],
  publiek: ['#e9dcc0', '#d8c39a', '#a8342a', '#c98a3c', '#7d5b3a', '#f1e6d0', '#5e6b46']
};
const E = V.breed / 100, F = V.lang / 100, HK = V.hoek / 100, GD = V.doel / 100;

/* ============================================================
   2. HULPJES: texturen worden op een onzichtbaar doek getekend
   ============================================================ */
const maak = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); return k; };
const tex = (k, rx = 1, ry = 1, kleur = true) => { const t = new T.CanvasTexture(k); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (kleur) t.colorSpace = T.SRGBColorSpace; return t; };
let zaad = 7; const kans = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
const std = (o) => new T.MeshStandardMaterial(o);
const houtDoek = maak(512, 512, (x, w, h) => { x.fillStyle = '#8d8d8d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const y = kans() * h, l = 80 + kans() * 430; x.strokeStyle = kans() < .5 ? `rgba(0,0,0,${kans() * .2})` : `rgba(255,255,255,${kans() * .13})`; x.lineWidth = 1 + kans() * 2; const a = kans() * w - 60; x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + l / 3, y + 4, a + l / 2, y - 4, a + l, y); x.stroke(); } for (let i = 0; i < 4; i++) { x.fillStyle = '#0009'; x.fillRect(0, i * 128, w, 3); } });
const steenDoek = maak(512, 512, (x, w, h) => { x.fillStyle = '#5b5b5b'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const g = 125 + kans() * 70 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.roundRect(k * 118 + (r % 2) * 59 + 3, r * 64 + 3, 112, 58, 8); x.fill(); } for (let i = 0; i < 5000; i++) { x.fillStyle = kans() < .5 ? '#0002' : '#fff1'; x.fillRect(kans() * w, kans() * h, 3, 3); } });
const gloedDoek = maak(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#fff8'); g.addColorStop(.6, '#fff2'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), gloedTex = tex(gloedDoek);
const vlamTex = tex(maak(96, 160, x => { const g = x.createRadialGradient(48, 118, 4, 48, 100, 78); g.addColorStop(0, '#fffbe0'); g.addColorStop(.28, '#ffd257'); g.addColorStop(.6, '#ff7a1ccc'); g.addColorStop(1, '#ff300000'); x.fillStyle = g; x.beginPath(); x.moveTo(50, 2); x.bezierCurveTo(56, 50, 92, 82, 82, 124); x.bezierCurveTo(74, 160, 22, 160, 14, 124); x.bezierCurveTo(6, 84, 44, 60, 50, 2); x.fill(); }));
// Eigen embleem: lauwerkrans met gekruiste zwaarden
function embleem(x, s, kleur, vul) {
  x.save(); x.scale(s, s); x.fillStyle = vul; x.beginPath(); x.arc(0, 0, 1.12, 0, 7); x.fill(); x.fillStyle = x.strokeStyle = kleur; x.lineCap = 'round';
  for (const k of [-1, 1]) { x.save(); x.rotate(k * .8); x.beginPath(); x.moveTo(-.09, .32); x.lineTo(-.09, -.58); x.lineTo(0, -.8); x.lineTo(.09, -.58); x.lineTo(.09, .32); x.fill(); x.fillRect(-.24, .32, .48, .09); x.fillRect(-.055, .4, .11, .28); x.beginPath(); x.arc(0, .72, .1, 0, 7); x.fill(); x.restore(); }
  for (const k of [-1, 1]) for (let i = 0; i < 11; i++) for (const q of [-1, 1]) { const a = Math.PI / 2 + k * (.12 + i * .245); x.save(); x.translate(Math.cos(a) * (1.18 + q * .11), Math.sin(a) * (1.18 + q * .11)); x.rotate(a + k * (Math.PI / 2 - q * .5)); x.beginPath(); x.ellipse(.08, 0, .19, .075, 0, 0, 7); x.fill(); x.restore(); }
  x.restore();
}

/* ============================================================
   3. TONEEL EN LICHT
   ============================================================ */
const doek = $('doek'), r3 = new T.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
r3.toneMapping = T.ACESFilmicToneMapping; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap;
const toneel = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .3, 160); toneel.fog = new T.Fog('#5a2c22', 40, 130);
// omgeving die weerspiegelt in goud, lak en metaal
{ const o = new T.Scene(), p = (kl, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(kl).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); };
  o.background = new T.Color('#0d0a14'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; p('#ff9a3c', 9, Math.cos(a) * 9, 2.2, Math.sin(a) * 9, .9, 2); } p('#8aa4ff', .5, 2, 10, -3, 7, 7); p('#ffcf8a', 3, -4, 8, 5, 5, 2);
  toneel.environment = new T.PMREMGenerator(r3).fromScene(o, .03).texture; }
const hemel = new T.HemisphereLight('#c8b4c8', '#9a7a58', 1.5), maan = new T.SpotLight('#ffdcae', 900, 60, .62, .55, 2); maan.position.set(-5, 19, 5); maan.target.position.set(0, 0, 0); maan.castShadow = true; maan.shadow.mapSize.set(1024, 1024); maan.shadow.bias = -.0006; maan.shadow.normalBias = .03; maan.shadow.camera.near = 8; maan.shadow.camera.far = 32;
const zon = new T.DirectionalLight('#ff9d55', 1.5); zon.position.set(-30, 17, 14); toneel.add(hemel, maan, maan.target, zon);
const vuurlicht = [[-6.2, -6], [6.2, -6], [-6.2, 4], [6.2, 4]].map(([x, z]) => { const l = new T.PointLight('#ffa65c', 60, 26, 1.8); l.position.set(x, 3.2, z); toneel.add(l); return l; });
const zet = (geo, mat, x = 0, y = 0, z = 0, ouder = toneel) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); ouder.add(m); return m; };
const gloei = (kleur, x, y, z, s) => { const p = new T.Sprite(new T.SpriteMaterial({ map: gloedTex, color: kleur, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); p.position.set(x, y, z); p.scale.set(s, s, 1); toneel.add(p); return p; };

const M = {
  hout: std({ color: THEMA.hout, map: tex(houtDoek), roughness: .55, metalness: 0 }), donkerhout: std({ color: '#3a2114', map: tex(houtDoek, 3, 1), roughness: .8 }),
  goud: std({ color: THEMA.goud, metalness: 1, roughness: .26 }), steen: std({ color: THEMA.steen, map: tex(steenDoek, 3, 2), bumpMap: tex(steenDoek, 3, 2, false), bumpScale: 2, roughness: .95 }),
  zwart: new T.MeshBasicMaterial({ color: '#050203' }), ijzer: std({ color: '#2c2b30', metalness: .9, roughness: .45 })
};

/* ============================================================
   4. DE TAFEL
   ============================================================ */
function omtrek(p, m, gat) {                         // afgeronde rechthoek, m = zoveel groter, gat = met de doelopeningen erin
  const e = E + m, f = F + m, h = HK + m, q = Math.PI / 2; p.moveTo(-e + h, -f); if (gat) { p.lineTo(-GD, -f); p.lineTo(-GD, -f - .5); p.lineTo(GD, -f - .5); p.lineTo(GD, -f); }
  p.lineTo(e - h, -f); p.absarc(e - h, -f + h, h, -q, 0, false); p.lineTo(e, f - h); p.absarc(e - h, f - h, h, 0, q, false); if (gat) { p.lineTo(GD, f); p.lineTo(GD, f + .5); p.lineTo(-GD, f + .5); p.lineTo(-GD, f); }
  p.lineTo(-e + h, f); p.absarc(-e + h, f - h, h, q, 2 * q, false); p.lineTo(-e, -f + h); p.absarc(-e + h, -f + h, h, 2 * q, 3 * q, false); return p;
}
const plat = (vorm, diep, mat, y, bevel = 0) => { const g = new T.ExtrudeGeometry(vorm, { depth: diep, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }); g.rotateX(-Math.PI / 2); const m = zet(g, mat, 0, y, 0); m.castShadow = m.receiveShadow = true; return m; };
const vlakDoek = maak(1024, 1740, (x, w, h) => {      // het speelvlak: donkergroen marmer met een meanderrand
  const g = x.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, h * .62); g.addColorStop(0, '#1d4c43'); g.addColorStop(.6, THEMA.veld); g.addColorStop(1, THEMA.veldDonker); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const a = kans() * w, b = kans() * h, s = 40 + kans() * 170, q = x.createRadialGradient(a, b, 0, a, b, s), k = kans() < .5 ? '90,170,140' : '0,0,0'; q.addColorStop(0, `rgba(${k},.11)`); q.addColorStop(1, `rgba(${k},0)`); x.fillStyle = q; x.fillRect(a - s, b - s, s * 2, s * 2); }
  for (let i = 0; i < 90; i++) { let a = kans() * w, b = kans() * h, q = kans() * 7; x.strokeStyle = `rgba(215,240,220,${.04 + kans() * .17})`; x.lineWidth = .6 + kans() * 2.4; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) { q += (kans() - .5) * 1.3; a += Math.cos(q) * 38; b += Math.sin(q) * 38; x.lineTo(a, b); } x.stroke(); }
  // meander: eerst de baan, dan het patroon, stukje per stukje langs de rand
  const m = 46, rd = 118; x.lineWidth = 58; x.strokeStyle = '#07100ecc'; x.beginPath(); x.roundRect(m, m, w - 2 * m, h - 2 * m, rd); x.stroke(); x.strokeStyle = '#c08a3a'; x.lineWidth = 4; for (const d of [-29, 29]) { x.beginPath(); x.roundRect(m + d, m + d, w - 2 * m - 2 * d, h - 2 * m - 2 * d, rd - d); x.stroke(); }
  x.strokeStyle = '#d9a954'; x.lineWidth = 5; x.lineJoin = 'miter'; const sleutel = (a, b, hoek) => { x.save(); x.translate(a, b); x.rotate(hoek); x.beginPath(); x.moveTo(-24, 18); x.lineTo(-24, -18); x.lineTo(16, -18); x.lineTo(16, 8); x.lineTo(-8, 8); x.lineTo(-8, -5); x.moveTo(-24, 18); x.lineTo(24, 18); x.stroke(); x.restore(); };
  for (let a = m + rd + 24; a < w - m - rd; a += 48.6) { sleutel(a, m, 0); sleutel(w - a, h - m, Math.PI); } for (let b = m + rd + 24; b < h - m - rd; b += 48.6) { sleutel(w - m, b, Math.PI / 2); sleutel(m, h - b, -Math.PI / 2); }
  for (const s of [0, 1]) { x.save(); x.translate(w / 2, h / 2); if (s) x.rotate(Math.PI); x.translate(0, 395); embleem(x, 98, '#c9964a', '#0a1f1b'); x.restore(); }
  const px = w / (E * 2); x.strokeStyle = THEMA.lijn; x.shadowColor = '#ffb34788'; x.shadowBlur = 12; x.lineWidth = 9; x.beginPath(); x.moveTo(80, h / 2); x.lineTo(w - 80, h / 2); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 1.18 * px, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h / 2, 1.05 * px, 0, 7); x.stroke(); x.lineWidth = 8;
  for (const y of [0, h]) { x.beginPath(); x.arc(w / 2, y, 1.95 * px, 0, 7); x.stroke(); } x.setLineDash([32, 18]); x.lineWidth = 6; for (const y of [h * .27, h * .73]) { x.beginPath(); x.moveTo(80, y); x.lineTo(w - 80, y); x.stroke(); } x.setLineDash([]); x.shadowBlur = 0; x.fillStyle = THEMA.lijn; x.beginPath(); x.arc(w / 2, h / 2, 17, 0, 7); x.fill();
});
const ruw = maak(512, 870, (x, w, h) => { x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const a = kans() * w, b = kans() * h, s = 20 + kans() * 90, g = x.createRadialGradient(a, b, 0, a, b, s), k = kans() < .5 ? '0,0,0' : '255,255,255'; g.addColorStop(0, `rgba(${k},.12)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(a - s, b - s, s * 2, s * 2); } for (let i = 0; i < 260; i++) { x.strokeStyle = '#ffffff30'; const a = kans() * w, b = kans() * h, q = kans() * 7, l = 20 + kans() * 90; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l); x.stroke(); } });
const vlakGeo = new T.ShapeGeometry(omtrek(new T.Shape(), 0), 20); { const p = vlakGeo.attributes.position, u = vlakGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + E) / (2 * E), (p.getY(i) + F) / (2 * F)); vlakGeo.rotateX(-Math.PI / 2); }
const vlakMat = new T.MeshPhysicalMaterial({ map: THEMA.vlak ? new T.TextureLoader().load(THEMA.vlak, t => { t.colorSpace = T.SRGBColorSpace; }) : tex(vlakDoek), roughnessMap: tex(ruw, 1, 1, false), roughness: .85, clearcoat: .8, clearcoatRoughness: .16, transparent: true, opacity: .87 });
const vlak = zet(vlakGeo, vlakMat); vlak.receiveShadow = true; vlak.renderOrder = 1;
zet(new T.BoxGeometry(E * 2 + 1, .1, F * 2 + 1.1), M.zwart, 0, -1.1, 0);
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

/* ============================================================
   5. PUSHERS EN PUCK, met hun spiegelbeeld in de lak
   ============================================================ */
const draai = (p, mat) => new T.Mesh(new T.LatheGeometry(p.map(a => new T.Vector2(...a)), 48), mat);
function pusher(kleur, metaal, licht = '#000') {
  const g = new T.Group(), r = R / 100, lak = new T.MeshPhysicalMaterial({ color: kleur, roughness: .35, metalness: .25, clearcoat: 1, clearcoatRoughness: .08 }), met = std({ color: metaal, metalness: 1, roughness: .22, emissive: licht, emissiveIntensity: 1.6 });
  g.add(draai([[0, .02], [r - .03, .02], [r, .06], [r, .17], [r - .03, .22], [r - .1, .23], [r - .14, .19], [r - .17, .12], [.24, .1], [.2, .13]], lak)); g.add(draai([[r - .005, .08], [r + .008, .1], [r + .008, .14], [r - .005, .16]], met));
  g.add(draai([[.25, .1], [.21, .16], [.165, .28], [.16, .4], [.2, .5], [.215, .58], [.19, .67], [.12, .73], [0, .75]], lak)); g.add(draai([[.165, .36], [.19, .38], [.19, .43], [.165, .45]], met)); g.add(draai([[.1, .735], [.09, .77], [0, .785]], met));
  g.traverse(m => { m.castShadow = true; }); return g;
}
const P1 = pusher(THEMA.jij, '#fff0c8'), P2 = pusher(BOT.kleur, BOT.metaal, BOT.gloed), PK = new T.Group(); { const r = PR / 100; PK.add(draai([[0, .02], [r - .03, .02], [r, .05], [r, .11], [r - .03, .14], [r - .08, .14], [r - .1, .125], [0, .125]], std({ color: '#efe6d2', roughness: .4 })), draai([[r - .1, .13], [r - .09, .145], [r - .17, .145], [r - .16, .13]], M.goud)); PK.children.forEach(m => { m.castShadow = true; }); }
{ const k = new T.Shape(); k.absarc(0, .5, .34, .15, Math.PI - .15, false); k.absarc(0, .5, .2, Math.PI - .15, .15, true); const kam = new T.Mesh(new T.ExtrudeGeometry(k, { depth: .07, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), std({ color: '#d8261a', roughness: .7, emissive: '#5a0a05' })); kam.rotation.y = Math.PI / 2; kam.position.set(-.035, .1, 0); kam.castShadow = true; P2.add(kam); }
versier(T, P2, BOT.soort);
const kopie = [P1, P2, PK].map(p => { const k = p.clone(true); k.scale.y = -1; k.traverse(m => { m.castShadow = false; if (m.material) { m.material = m.material.clone(); m.material.side = T.BackSide; } }); toneel.add(p, k); return k; });
const onder = [THEMA.jij, THEMA.hij, '#ffe9b0'].map((kl, i) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: gloedTex, color: kl, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(i < 2 ? 2.3 : 1.5); m.renderOrder = 2; toneel.add(m); return m; });
const spoor = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(onder[2].geometry, onder[2].material.clone()); m.rotation.x = -Math.PI / 2; m.scale.setScalar(.25 + i * .045); m.renderOrder = 2; toneel.add(m); return { m, x: 0, z: 0 }; });

/* ============================================================
   6. HET DECOR: een ovale arena van zandsteen
   Alles wordt rond een ovaal gelegd. "uit" = hoe ver iets buiten de rand van het zand staat.
   ============================================================ */
const OA = 11, OB = 14.5, plekken = [];
function loft(profiel, mat, van = 0, tot = Math.PI * 2, tegel = 4, seg = 120) {     // trekt een zijaanzicht [uit, hoogte] rond het ovaal
  const p = [], u = [], ix = []; let v = 0; for (let j = 0; j < profiel.length - 1; j++) { const [o1, y1] = profiel[j], [o2, y2] = profiel[j + 1], v2 = v + Math.hypot(o2 - o1, y2 - y1) / tegel, st = p.length / 3; for (let i = 0; i <= seg; i++) { const t = van + (tot - van) * i / seg, l = t * (OA + OB + 10) / 2 / tegel; p.push((OA + o1) * Math.cos(t), y1, (OB + o1) * Math.sin(t), (OA + o2) * Math.cos(t), y2, (OB + o2) * Math.sin(t)); u.push(l, v, l, v2); if (i < seg) { const k = st + i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } v = v2; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return zet(g, mat);
}
function rondom(uit, n) {                            // n plaatsen op gelijke afstand, met de draaihoek naar het midden
  const a = OA + uit, b = OB + uit, N = 1440, l = [0], pt = t => [a * Math.cos(t), b * Math.sin(t)]; for (let i = 1; i <= N; i++) { const [x, z] = pt(i * 2 * Math.PI / N), [q, w] = pt((i - 1) * 2 * Math.PI / N); l.push(l[i - 1] + Math.hypot(x - q, z - w)); }
  let k = 0; return Array.from({ length: n }, (_, i) => { const s = l[N] * (i + .5) / n; while (l[k + 1] < s) k++; const t = (k + (s - l[k]) / (l[k + 1] - l[k])) * 2 * Math.PI / N, [x, z] = pt(t); return { x, z, t, hoek: Math.atan2(-Math.cos(t) / a, -Math.sin(t) / b), breed: l[N] / n }; });
}
const hulp = new T.Object3D(), veel = (geo, mat, lijst, f) => { const m = new T.InstancedMesh(geo, mat, lijst.length); lijst.forEach((p, i) => { hulp.position.set(p.x, 0, p.z); hulp.rotation.set(0, p.hoek || 0, 0); hulp.scale.set(1, 1, 1); f(hulp, p, i); hulp.updateMatrix(); m.setMatrixAt(i, hulp.matrix); }); m.frustumCulled = false; toneel.add(m); return m; };
// grote, bleke blokken travertijn met gaatjes
const travertijn = maak(512, 512, (x, w, h) => { x.fillStyle = '#9d9488'; x.fillRect(0, 0, w, h); for (let q = 0; q < 4; q++) for (let k = -1; k < 3; k++) { const g = 205 + kans() * 40 | 0; x.fillStyle = `rgb(${g},${g - 5},${g - 14})`; x.fillRect(k * 256 + (q % 2) * 128 + 2, q * 128 + 2, 252, 124); } for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(80,60,40,${kans() * .3})`; x.fillRect(kans() * w, kans() * h, 2 + kans() * 5, 1 + kans() * 3); } });
const beide = o => std({ side: T.DoubleSide, ...o }), zandsteen = beide({ color: '#e8d6b6', map: tex(travertijn), bumpMap: tex(travertijn, 1, 1, false), bumpScale: 1.2, roughness: .95 }), marmer = std({ color: '#efe0c4', roughness: .5 }), donker = new T.MeshBasicMaterial({ color: '#070302', side: T.DoubleSide });
// zand, met sporen van de hark
{ const g = zet(new T.CircleGeometry(60, 64), std({ color: THEMA.grond, map: tex(maak(512, 512, x => { x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 14000; i++) { const k = 120 + kans() * 135 | 0; x.fillStyle = `rgba(${k},${k},${k},.45)`; x.fillRect(kans() * 512, kans() * 512, 2, 2); } for (let i = 0; i < 40; i++) { x.strokeStyle = i % 2 ? '#0000000d' : '#ffffff12'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 512; k += 16) x.lineTo(k, i * 12.8 + Math.sin(k * Math.PI / 128) * 5); x.stroke(); } }), 16, 16), roughness: 1 }), 0, -2.1, 0); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; }
// de muur rond het zand, met een opening voor de tunnel aan jouw kant
const GAT = 1.7 / OA; loft([[0, -2.1], [0, 1.75]], zandsteen, Math.PI / 2 + GAT, Math.PI * 2.5 - GAT); loft([[.35, 1.95], [-.18, 1.95], [-.18, 1.7], [0, 1.6]], marmer); loft([[-.03, -.05], [-.03, .22]], M.goud, Math.PI / 2 + GAT, Math.PI * 2.5 - GAT);
// de trappen
const trap = [[0, 1.95], [1.2, 1.95]]; let to = 1.2, ty = 1.95; const rijen = [];
for (let i = 0; i < 10; i++) { const h = i === 5 ? 1.5 : .62; ty += h; trap.push([to, ty]); rijen.push([to + .45, ty]); to += .95; trap.push([to, ty]); } trap.push([to + 1.2, ty]); loft(trap, zandsteen, 0, Math.PI * 2, 3);
// de tunnel
{ const z0 = OB - .2, lang = 12, boog = new T.Shape(); boog.moveTo(-2.1, 0); boog.lineTo(-2.1, 3.95); boog.lineTo(2.1, 3.95); boog.lineTo(2.1, 0); boog.lineTo(1.35, 0); boog.lineTo(1.35, 2.2); boog.absarc(0, 2.2, 1.35, 0, Math.PI, false); boog.lineTo(-1.35, 0); const p = zet(new T.ExtrudeGeometry(boog, { depth: .5, bevelEnabled: false, curveSegments: 20 }), std({ color: '#d9b98a', roughness: .9 }), 0, -2.1, z0 - .2);
  for (const s of [-1, 1]) { const w = zet(new T.PlaneGeometry(lang, 2.2), beide({ color: '#8a6a48', map: tex(steenDoek, 3, .6), roughness: 1 }), s * 1.35, -1, z0 + lang / 2); w.rotation.y = s * Math.PI / 2; } const v = zet(new T.CylinderGeometry(1.35, 1.35, lang, 20, 1, true, 0, Math.PI), beide({ color: '#8a6a48', map: tex(steenDoek, 2, 3), roughness: 1 }), 0, .1, z0 + lang / 2); v.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0))); }
// twee verdiepingen met bogen, elk met een eigen gloed erachter
const BOGEN = 46, buiten = rondom(to + 1.5, BOGEN), BH = 3.7; const paneel = (() => { const w = buiten[0].breed / 2 + .06, s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, BH); s.lineTo(-w, BH); const g = new T.Path(); g.moveTo(-1, .25); g.lineTo(-1, 1.9); g.absarc(0, 1.9, 1, Math.PI, 0, true); g.lineTo(1, .25); s.holes.push(g); return new T.ExtrudeGeometry(s, { depth: .7, bevelEnabled: false, curveSegments: 10 }); })();
const steenGlad = std({ color: '#e0cba6', map: tex(travertijn, .3, .3), roughness: .95 }), gloedjes = [0, 1].map(e => { const y = ty + e * (BH + .35); veel(paneel, steenGlad, buiten, h => { h.position.y = y; }); veel(new T.CylinderGeometry(.19, .23, BH, 8), marmer, buiten, (h, p) => { h.position.y = y + BH / 2; h.translateX(p.breed / 2); h.translateZ(.78); }); loft([[to + .55, y + BH], [to + .35, y + BH + .18], [to + .35, y + BH + .35], [to + 2, y + BH + .35]], marmer);
  const m = veel(new T.PlaneGeometry(2.1, 2.9), new T.MeshBasicMaterial({ color: '#fff', fog: false, map: tex(maak(64, 96, x => { const g = x.createRadialGradient(32, 78, 4, 32, 60, 62); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#b0b0b0'); g.addColorStop(1, '#303030'); x.fillStyle = g; x.fillRect(0, 0, 64, 96); })) }), buiten, h => { h.position.y = y + 1.6; }); buiten.forEach((_, i) => m.setColorAt(i, new T.Color('#000'))); return m; });
// zonnedoek: banen stof aan masten, open boven het veld
const top = ty + 2 * (BH + .35); { const n = 46, p = [], k = [], ix = [], A = new T.Color(THEMA.doek1), Bk = new T.Color(THEMA.doek2), S2 = 8; for (let i = 0; i < n; i++) { const c0 = i % 2 ? A : Bk; for (let a = 0; a <= S2; a++) for (let r = 0; r <= 6; r++) { const t = (i + a / S2) * 2 * Math.PI / n, bol = Math.sin(a / S2 * Math.PI), q = r / 6, o = to + 1.9 - q * (8.6 - bol * .9), y = top + 1.2 - Math.sin(q * Math.PI * .8) * .9 - bol * .3 * q - q * .5; p.push((OA + o) * Math.cos(t), y, (OB + o) * Math.sin(t)); k.push(c0.r, c0.g, c0.b); if (a < S2 && r < 6) { const s = p.length / 3 - 1; ix.push(s, s + 1, s + 7, s + 1, s + 8, s + 7); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); g.setIndex(ix); g.computeVertexNormals(); zet(g, beide({ vertexColors: true, roughness: .9 })); veel(new T.CylinderGeometry(.07, .1, 3.4, 6), M.donkerhout, buiten, h => { h.position.y = top + 1; h.translateZ(-.4); }); }
// publiek
for (const [o, y] of rijen) for (const p of rondom(o, Math.floor(Math.PI * (OA + OB + 2 * o) / .92))) if (kans() < .74 && !(p.z < 0 && Math.abs(p.x) < 5.6 && y < 6)) plekken.push(new T.Vector3(p.x + (kans() - .5) * .2, y, p.z + (kans() - .5) * .2));
const lijf = new T.InstancedMesh(new T.CapsuleGeometry(.21, .34, 2, 7), std({ roughness: .95 }), plekken.length), hoofd = new T.InstancedMesh(new T.SphereGeometry(.15, 7, 6), std({ roughness: .8 }), plekken.length), mat4 = new T.Matrix4(); lijf.frustumCulled = hoofd.frustumCulled = false; toneel.add(lijf, hoofd);
plekken.forEach((p, i) => { p.f = kans() * 6.3; lijf.setColorAt(i, new T.Color(THEMA.publiek[kans() * THEMA.publiek.length | 0]).multiplyScalar(.7 + kans() * .5)); hoofd.setColorAt(i, new T.Color(['#e0ac86', '#c68c64', '#8f5d3e', '#f0c6a4'][kans() * 4 | 0])); lijf.setMatrixAt(i, mat4.makeTranslation(p.x, p.y + .36, p.z)); hoofd.setMatrixAt(i, mat4.makeTranslation(p.x, p.y + .87, p.z)); });
function juich(hard) { const a = lijf.instanceMatrix.array, b = hoofd.instanceMatrix.array, w = tijd * (hard > .25 ? 9 : 1.6), k = rustig ? 0 : .03 + hard * .36; for (let i = 0; i < plekken.length; i++) { const p = plekken[i], s = Math.max(0, Math.sin(w + p.f)) * k; a[i * 16 + 13] = p.y + .36 + s; b[i * 16 + 13] = p.y + .87 + s; } lijf.instanceMatrix.needsUpdate = hoofd.instanceMatrix.needsUpdate = true; }
// bronzen schilden op de muur
{ const s = rondom(-.08, 26).filter(p => Math.abs(p.x) > 5.4); veel(new T.SphereGeometry(.62, 24, 8, 0, 7, 0, 1), M.goud, s, h => { h.position.y = .85; h.rotateX(Math.PI / 2); h.scale.set(1, .45, 1); h.translateY(-.2); }); veel(new T.SphereGeometry(.17, 12, 8), M.goud, s, h => { h.position.y = .85; h.translateZ(.17); }); }
// vaandels
const vaanTex = [[THEMA.doek1, THEMA.goud, '#3a0910'], [THEMA.doek2, '#6a1410', '#f0cf85']].map(([a, b, d]) => tex(maak(256, 512, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let i = 0; i < 16; i++) x.fillRect(i * 16 + 3, h - 26, 10, 26); x.strokeStyle = b; x.lineWidth = 10; x.strokeRect(14, 5, w - 28, h - 42); x.translate(w / 2, h * .45); embleem(x, 62, b, d); })));
const vaandels = [], vaan = (x, y, z, hoek, i, s = 1) => { const m = zet(new T.PlaneGeometry(1.5 * s, 3 * s, 6, 10), std({ map: vaanTex[i % 2], side: T.DoubleSide, roughness: .85 }), x, y, z); m.rotation.y = hoek; m.basis = m.geometry.attributes.position.array.slice(); m.f = i; vaandels.push(m); zet(new T.CylinderGeometry(.05, .05, 1.8 * s, 8), M.goud, x, y + 1.5 * s, z).rotation.set(0, hoek, Math.PI / 2, 'YXZ'); };
rondom(to + .25, 12).forEach((p, i) => vaan(p.x, ty + BH + .4, p.z, p.hoek, i, 1.35));
// de tempelpoort met het scorebord
const PZ = -13.1, zuil = std({ color: '#efdfc2', roughness: .6, flatShading: true }); for (const x of [-4.9, -3.75, 3.75, 4.9]) { zet(new T.CylinderGeometry(.36, .44, 7.2, 14), zuil, x, 1.7, PZ + .5); for (const [y, r, h] of [[-1.95, .6, .35], [5.4, .56, .35]]) zet(new T.CylinderGeometry(r, r, h, 20), M.goud, x, y, PZ + .5); }
zet(new T.BoxGeometry(11.6, .8, 2), marmer, 0, 5.95, PZ); zet(new T.BoxGeometry(12, .16, 2.3), M.goud, 0, 6.4, PZ); { const s = new T.Shape(); s.moveTo(-6, 0); s.lineTo(6, 0); s.lineTo(0, 2); const g = zet(new T.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }), marmer, 0, 6.5, PZ - .8); g.castShadow = false; const e = zet(new T.PlaneGeometry(2, 2), new T.MeshStandardMaterial({ transparent: true, metalness: .7, roughness: .35, map: tex(maak(256, 256, x => { x.translate(128, 128); embleem(x, 62, '#c98f35', '#5a120e'); })) }), 0, 7.35, PZ + 1.02); }
zet(new T.BoxGeometry(6.7, 7.6, .3), std({ color: '#7d1a14', roughness: .8 }), 0, 1.7, PZ - .3); zet(new T.PlaneGeometry(2.6, 3.4), donker, 0, -.4, PZ - .12); for (let i = -3; i < 4; i++) zet(new T.CylinderGeometry(.05, .05, 3.4, 6), M.ijzer, i * .38, -.4, PZ); for (let i = 0; i < 4; i++) zet(new T.BoxGeometry(2.6, .08, .08), M.ijzer, 0, -1.6 + i * .8, PZ);
zet(new T.BoxGeometry(6.6, 2.75, .3), M.goud, 0, 3.55, PZ + .05); const bordDoek = maak(1024, 384, () => {}), bordTex = tex(bordDoek), bordVlak = zet(new T.PlaneGeometry(6.35, 2.5), new T.MeshBasicMaterial({ map: bordTex, fog: false }), 0, 3.55, PZ + .22); let bordStand = '';
function scorebord() {
  const k = Math.ceil(klok), t = klok > 0 ? '0:' + String(k).padStart(2, '0') : 'gold', s = [jij.punten, hij.punten, t].join(); if (s === bordStand) return; bordStand = s; const x = bordDoek.getContext('2d'); x.shadowBlur = 0; x.fillStyle = '#16070a'; x.fillRect(0, 0, 1024, 384); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [w, px, y, m, kl] of [['You', 190, 70, 62, THEMA.jij], [BOT.naam, 800, 70, 62, THEMA.hij], [jij.punten, 190, 230, 230, THEMA.jij], [hij.punten, 820, 230, 230, THEMA.hij], [t, 506, 225, 120, '#fff3dc']]) { x.font = `700 ${m}px Cinzel,Georgia,serif`; x.fillStyle = x.shadowColor = kl; x.shadowBlur = 22; x.fillText(w, px, y, 400); } bordTex.needsUpdate = true;
}
// fakkels
const FAKKELS = [[-7.1, 6.4], [7.1, 6.4], [-7.1, 2.2], [7.1, 2.2], [-7.1, -2], [7.1, -2], [-7.1, -6.2], [7.1, -6.2], [-2.6, -11.2], [2.6, -11.2]];
const fakkels = FAKKELS.map(([x, z], i) => { zet(new T.CylinderGeometry(.24, .32, 3.4, 12), zuil, x, -.4, z); zet(new T.BoxGeometry(.9, .3, .9), marmer, x, -1.95, z); zet(new T.CylinderGeometry(.62, .2, .5, 20), M.goud, x, 1.5, z); const vl = [0, 1, 2].map(k => { const s = new T.Sprite(new T.SpriteMaterial({ map: vlamTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); s.center.set(.5, .12); s.position.set(x, 1.78, z); toneel.add(s); return s; }); return { vl, halo: gloei('#ff7a22', x, 2.5, z, 5), i, aan: 1, poef: 0 }; });
// avondlucht met wolkenslierten en een lage zon
const luchtMat = new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: tex(maak(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h * .56); THEMA.lucht.forEach((k, i) => g.addColorStop([0, .6, 1][i], k)); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,${150 + kans() * 70 | 0},${110 + kans() * 60 | 0},${kans() * .13})`; x.beginPath(); x.ellipse(kans() * w, h * (.18 + kans() * .3), 40 + kans() * 150, 2 + kans() * 7, 0, 0, 7); x.fill(); } for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,245,225,${kans() * .7})`; x.fillRect(kans() * w, kans() * h * .2, 1.4, 1.4); } })) }), lucht = zet(new T.SphereGeometry(140, 32, 20), luchtMat); lucht.renderOrder = -1; const zonGloed = gloei('#ffb066', -60, 26, -75, 60);
// zoeklichten: kegels licht vanaf de torens en de hoeken
const straalGeo = new T.ConeGeometry(1.3, 1, 24, 1, true); straalGeo.translate(0, -.5, 0); straalGeo.rotateX(-Math.PI / 2); { const p = straalGeo.attributes.position, k = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const a = p.getZ(i) > .5 || p.getZ(i) < -.5 ? .06 : 1; k.set([a, a, a], i * 3); } straalGeo.setAttribute('color', new T.BufferAttribute(k, 3)); }
const stralen = [[-5, 9, -13], [5, 9, -13], [-15, 9, 5], [15, 9, 5]].map(([x, y, z], i) => { const m = zet(straalGeo, new T.MeshBasicMaterial({ color: i % 2 ? '#ffb347' : '#ff5a3c', vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.FrontSide, fog: false }), x, y, z), plas = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ map: gloedTex, color: m.material.color, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); plas.rotation.x = -Math.PI / 2; plas.renderOrder = 3; toneel.add(plas); for (const k of [.86, .72, .58, .44, .3, .16]) { const b = new T.Mesh(straalGeo, m.material); b.scale.set(k, k, 1); m.add(b); }      /* smalle kegels in elkaar = zachte rand */ return { m, plas }; });
// letters die op het speelvlak geprojecteerd worden
const letterDoek = maak(1024, 1740, () => {}), letterTex = tex(letterDoek), letters = new T.Mesh(new T.PlaneGeometry(E * 2, F * 2), new T.MeshBasicMaterial({ map: letterTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); letters.rotation.x = -Math.PI / 2; letters.position.y = .03; letters.renderOrder = 4; toneel.add(letters); let letterStand = '';
function projecteer(s, regels) { if (s === letterStand) return; letterStand = s; const x = letterDoek.getContext('2d'); x.clearRect(0, 0, 1024, 1740); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, y, m, kl] of regels) { x.font = `700 ${m}px Cinzel,Georgia,serif`; x.fillStyle = x.shadowColor = kl; x.shadowBlur = 40; x.fillText(t, 512, y, 940); } letterTex.needsUpdate = true; }
// vonken en gensters
const NV = 420, vp = new Float32Array(NV * 3), vk = new Float32Array(NV * 3), vonk = Array.from({ length: NV }, () => ({ l: 0, d: 1, x: 0, y: -99, z: 0, a: 0, b: 0, c: 0, r: 1, g: 1, bl: 1, zw: 9 })), vg = new T.BufferGeometry(); vg.setAttribute('position', new T.BufferAttribute(vp, 3)); vg.setAttribute('color', new T.BufferAttribute(vk, 3)); const vm = new T.Points(vg, new T.PointsMaterial({ size: .2, map: gloedTex, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); vm.frustumCulled = false; toneel.add(vm); let vi = 0;
function spat(x, y, z, n, kl, kracht, omhoog, zw = 9) { const q = new T.Color(kl); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = Math.random() * kracht; Object.assign(vonk[vi = (vi + 1) % NV], { x, y, z, a: Math.cos(a) * s, c: Math.sin(a) * s, b: Math.random() * omhoog, l: .4 + Math.random() * .9, d: 1.1, r: q.r, g: q.g, bl: q.b, zw }); } }

/* ============================================================
   7. ELK BEELD: camera, licht en beweging
   ============================================================ */
let W = 0, H = 0, scherpte = Math.min(2, devicePixelRatio || 1), spelPos = new T.Vector3(), spelDoel = new T.Vector3(); const hoeken = [[-E - .95, F + .95], [E + .95, F + .95], [-E - .95, -F - .95], [E + .95, -F - .95]].map(([x, z]) => new T.Vector3(x, .3, z)), proef = new T.Vector3();
function maat() {                                    // zet de camera zo dicht mogelijk terwijl de hele tafel in beeld blijft
  W = doek.clientWidth; H = doek.clientHeight; r3.setPixelRatio(scherpte); r3.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  const helling = T.MathUtils.degToRad(klem(66 - (W / H - .5) * 17, 50, 66)), boven = 1 - 2 * 66 / H, onderk = -1 + 2 * 14 / H; let d = 24, z = 0;
  for (let i = 0; i < 40; i++) { cam.position.set(0, Math.sin(helling) * d, z + Math.cos(helling) * d); cam.lookAt(0, 0, z); cam.updateMatrixWorld(); let mx = 0, hi = -9, lo = 9; for (const h of hoeken) { proef.copy(h).project(cam); mx = Math.max(mx, Math.abs(proef.x)); hi = Math.max(hi, proef.y); lo = Math.min(lo, proef.y); } const k = Math.max(mx / .985, (hi - lo) / (boven - onderk)); d *= 1 + (k - 1) * .7; z += ((boven + onderk) / 2 - (hi + lo) / 2) * d * .25; }
  spelPos.copy(cam.position); spelDoel.set(0, 0, z);
}
const V3 = (x, y, z) => new T.Vector3(x, y, z), vlucht = new T.CatmullRomCurve3([V3(0, -.5, 24), V3(0, -.3, 15.5), V3(1.5, 1.4, 12), V3(-4.5, 6.5, 10), V3()]), kijk = new T.CatmullRomCurve3([V3(0, .3, 5), V3(0, 2.5, -8), V3(-1, 8.2, -14), V3(1, 2, -9), V3()]), oog = new T.Vector3(), blik = new T.Vector3();
let dimmen = 1, juichen = 0;
let effect = null;
function teken(dt) {
  const show = fase === 'show', s = sinds, goalNu = fase === 'goal', g = goalNu ? 1 - zacht((s - 1.4) / .6) : 0, eigen = scoorder === jij;
  for (const e of gebeurd) {
    if (e.soort === 'fakkel') { fakkels[e.x].poef = 1; spat(FAKKELS[e.x][0], 2.2, FAKKELS[e.x][1], 9, '#ff9a3c', 1.5, 5); } else if (e.soort === 'lamp') lampen[e.x].flits = 1; else if (e.soort === 'tel' || e.soort === 'start') { lampen.forEach(l => { l.flits = 1; }); if (e.soort === 'start') { fakkels.forEach(f => { f.poef = 1; }); juichen = .7; } }
    else if (e.soort === 'goal') { spat(e.x / 100, .3, e.y / 100, 110, eigen ? '#ffc04d' : '#ff6a45', 3.4, 9); fakkels.forEach(f => { f.poef = 1.4; }); juichen = eigen ? 1 : .35; }
    else { spat(e.x / 100, .15, e.y / 100, 3 + e.kracht * 14, e.soort === 'hij' ? '#ff7a55' : '#ffc66b', 1 + e.kracht * 3, 3); if (e.soort !== 'jij' && e.soort !== 'hij') { let b = lampen[0], bd = 1e9; for (const l of lampen) { const d = Math.hypot(l.x - e.x / 100, l.z - e.y / 100); if (d < bd) { bd = d; b = l; } } b.flits = Math.max(b.flits, .4 + e.kracht * .6); } }
  } gebeurd.length = 0;
  // hoe helder is de arena?
  const basis = show ? .03 + .22 * zacht((s - .6) / 2) + .75 * zacht((s - SHOW.tellen + .3) / 1.9) : 1 - .6 * g; dimmen += (basis - dimmen) * (show && s < .1 ? 1 : Math.min(1, dt * 14));
  hemel.intensity = 1.5 * dimmen; zon.intensity = 1.5 * dimmen; maan.intensity = 900 * dimmen; toneel.environmentIntensity = .15 + .6 * dimmen; luchtMat.color.setScalar(.12 + .88 * dimmen); zonGloed.material.opacity = .5 * dimmen; bordVlak.material.color.setScalar(show ? zacht((s - 2.1) / .4) : 1);
  let vuurSom = 0; fakkels.forEach((f, i) => {
    const doel = show ? +(s > SHOW.fakkels + i * SHOW.fakkelStap) : 1; f.aan += (doel - f.aan) * (show && s < .1 ? 1 : Math.min(1, dt * 9)); f.poef = Math.max(0, f.poef - dt * 1.7); vuurSom += f.aan; const t = rustig ? 0 : tijd;
    f.vl.forEach((v, k) => { const w = Math.sin(t * (9 + k * 2.3) + i * 3 + k * 2), z = (1 + f.poef * .9) * f.aan; v.scale.set((.62 - k * .13) * z, (1.4 - k * .27 + w * .16) * z, 1); v.material.rotation = Math.sin(t * (4 + k) + i + k) * .09; v.material.opacity = .5 * f.aan; }); f.halo.material.opacity = f.aan * (.32 + f.poef * .35 + Math.sin(t * 11 + i * 2) * .025);
    if (!rustig && f.aan > .5 && Math.random() < dt * 1.3) spat(FAKKELS[i][0], 2.6, FAKKELS[i][1], 1, '#ff9a4a', .4, 1.8, -.4);
  });
  vuurlicht.forEach((l, i) => { l.intensity = 34 * vuurSom / 10 * (1 + (rustig ? 0 : Math.sin(tijd * 9 + i * 2) * .09 + Math.sin(tijd * 17 + i) * .06)) * (1 + g * .5); });
  const teamKleur = goalNu ? (eigen ? THEMA.jij : THEMA.hij) : THEMA.gloed;
  lampen.forEach((l, i) => { l.flits = Math.max(0, l.flits - dt * 2.2); let a = show ? +(s > SHOW.lampen + i * SHOW.lampStap) : 1; if (goalNu) a = rustig ? .8 : 1 - g * .85 * (.5 + .5 * Math.sin(s * 9 - i * .9)); const h = a * .8 + l.flits * .9; l.mat.color.set(teamKleur).lerp(WIT, .45).multiplyScalar(.08 + h * 1.5); l.vl.material.color.set(teamKleur); l.vl.material.opacity = h * .3; l.halo.material.color.set(teamKleur); l.halo.material.opacity = h * .5; });
  buiten.forEach((p, i) => { const van = Math.abs(p.t - Math.PI * 1.5 + (p.t < Math.PI / 2 ? Math.PI * 2 : 0)) / Math.PI;      /* 0 = achter de tempel, 1 = achter jou */ gloedjes.forEach((m, e) => { let a = show ? zacht((s - SHOW.bogen - van * 1.4 - e * .3) / .25) : 1; if (goalNu) a = rustig ? 1 : 1 - g * .8 * (.5 + .5 * Math.sin(s * 8 - van * 14 - e)); a *= .75 + (rustig ? 0 : Math.sin(tijd * 6 + i * 2.1 + e) * .1); m.setColorAt(i, boogKleur.set(goalNu ? teamKleur : '#ff8a32').multiplyScalar(.03 + a)); }); }); gloedjes.forEach(m => { m.instanceColor.needsUpdate = true; });
  lijnMat.color.copy(lijnKleur.set(teamKleur)).multiplyScalar(show ? .05 + 1.1 * zacht((s - SHOW.lampen) / 1.1) : 1.1);
  const st = show ? zacht((s - SHOW.stralen[0]) / .4) * (1 - zacht((s - SHOW.stralen[1]) / .6)) : g * .8; stralen.forEach(({ m, plas }, i) => { m.visible = plas.visible = st > .01; if (!m.visible) return; const t = rustig ? 1 : tijd * 1.5 + i * 1.7, x = Math.sin(t) * 3, z = Math.sin(t * .8 + i * 2) * 5; m.lookAt(x, 0, z); m.scale.set(1, 1, m.position.distanceTo(proef.set(x, 0, z))); m.material.opacity = st * .075; plas.position.set(x, .02, z); plas.material.opacity = st * .55; if (goalNu) m.material.color.set(teamKleur); else m.material.color.set(i % 2 ? '#ffb347' : '#ff5a3c'); });
  // pushers en puck (met spiegelbeeld)
  const val = goalNu ? Math.min(1.4, s * s * 14) : 0, uitY = goalNu ? klem(puck.y + puck.vy * Math.min(s, .12), -V.lang - 26, V.lang + 26) : puck.y, zicht = show ? zacht((s - 2.4) / .5) : 1;
  [[P1, jij], [P2, hij], [PK, puck]].forEach(([p, o], i) => { const y = (show ? (1 - zicht) * 3 : 0) - (i === 2 ? val : 0); p.position.set(o.x / 100, y, (i === 2 ? uitY : o.y) / 100); if (i < 2) { p.rotation.z = klem(-o.vx * .00005, -.08, .08); p.rotation.x = klem(o.vy * .00005, -.08, .08); } else p.rotation.y += dt * 3; kopie[i].position.set(p.position.x, -Math.max(0, y), p.position.z); p.visible = zicht > 0; kopie[i].visible = zicht > 0 && (i < 2 || !goalNu); onder[i].position.set(p.position.x, .014, p.position.z); onder[i].material.opacity = zicht * (i < 2 ? .42 : goalNu ? 0 : .4); });
  if (fase === 'spel') { const q = spoor.shift(); q.x = puck.x / 100; q.z = puck.y / 100; spoor.push(q); } spoor.forEach((q, i) => { q.m.position.set(q.x, .016, q.z); q.m.scale.setScalar(.25 + i * .045); q.m.material.opacity = fase === 'spel' && sinds > .3 ? i / 14 * .3 : 0; });
  // letters op het veld
  let zl = 0; const tl = Math.floor((s - SHOW.tellen) / SHOW.tik), tr = (s - SHOW.tellen) / SHOW.tik - tl;
  if (show && s >= SHOW.tellen && tl < 3) { projecteer('t' + tl, [[3 - tl, 880, 860, '#fff0cf']]); zl = 1 - tr * tr; letters.scale.setScalar(1.12 - .25 * tr); } else if (show && s > SHOW.namen) { projecteer('n', [['You', 1270, 330, THEMA.jij], [BOT.naam, 520, 230, THEMA.hij]]); zl = zacht((s - SHOW.namen) / .3) * (1 - zacht((s - SHOW.tellen + .3) / .3)); letters.scale.setScalar(1); } else if (goalNu) { projecteer('g' + eigen, [['Goal!', 880, 430, eigen ? THEMA.jij : THEMA.hij]]); zl = zacht(s / .12) * (1 - zacht((s - 1.5) / .4)); letters.scale.setScalar(1.2 - .2 * zacht(s / .2)); } else if (fase === 'spel' && klok <= 0) { projecteer('goud', [['Golden goal', 880, 190, '#ffd98a']]); zl = .45; letters.scale.setScalar(1); }
  letters.visible = zl > .01; letters.material.opacity = zl;
  (effect ??= maakEffect(T, toneel, spat, P1, onder[0]))(dt);
  for (let i = 0; i < NV; i++) { const v = vonk[i]; if (v.l > 0) { v.l -= dt; v.b -= v.zw * dt; v.x += v.a * dt; v.y += v.b * dt; v.z += v.c * dt; if (v.y < .03 && v.zw > 0 && Math.abs(v.x) < E && Math.abs(v.z) < F) { v.y = .03; v.b *= -.4; } } const h = v.l > 0 ? v.l / v.d : 0; vp[i * 3] = v.x; vp[i * 3 + 1] = h ? v.y : -99; vp[i * 3 + 2] = v.z; vk[i * 3] = v.r * h * 1.6; vk[i * 3 + 1] = v.g * h * 1.6; vk[i * 3 + 2] = v.bl * h * 1.6; } vg.attributes.position.needsUpdate = vg.attributes.color.needsUpdate = true;
  juichen = Math.max(0, juichen - dt * .4); juich(juichen); if (!rustig) for (const m of vaandels) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = m.basis[i * 3 + 1], d = .5 - y / 3.4; p.setZ(i, Math.sin(tijd * 1.8 + m.f + y * 1.4 + m.basis[i * 3]) * .16 * d); } p.needsUpdate = true; }
  scorebord();
  // camera: vlucht tijdens de show, daarna vast boven je eigen helft
  if (show && !rustig) { vlucht.points[4].copy(spelPos); kijk.points[4].copy(spelDoel); const t = zacht(s / (SHOW.tellen + .1)); vlucht.getPoint(t, oog); kijk.getPoint(t, blik); } else { oog.copy(spelPos); blik.copy(spelDoel); if (!rustig && schud) { oog.x += Math.sin(tijd * 83) * .08 * schud; oog.y += Math.cos(tijd * 71) * .08 * schud; } }
  cam.position.copy(oog); cam.lookAt(blik); r3.render(toneel, cam);
}
const WIT = new T.Color('#fff'), boogKleur = new T.Color();

/* ============================================================
   8. DE LUS EN DE BEDIENING
   ============================================================ */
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
$('nog').onclick = () => { begin(); document.activeElement.blur(); }; $('start').onclick = () => { knop(); document.activeElement.blur(); }; $('sla').onclick = () => { sinds = SHOWDUUR; telF = AANTAL_FAKKELS; tel = AANTAL_LAMPEN + 3; };
$('geluid').onclick = () => { geluid = !geluid; $('geluid').textContent = geluid ? 'Sound on' : 'Sound off'; document.activeElement.blur(); };
$('wie').textContent = BOT.naam; new ResizeObserver(maat).observe(doek); maat();
try { await Promise.race([Promise.all([document.fonts.load('700 60px Cinzel', 'Jij'), document.fonts.load('700 30px "Alegreya Sans"', 'Jij')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
bordStand = ''; naar('menu'); window.proef = { teken, bordHtml, r3 }; requestAnimationFrame(lus);
