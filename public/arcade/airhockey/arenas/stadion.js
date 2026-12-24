// stadion.js: alles wat je ziet (3D met three.js). Maten: 1 = 100 speleenheden.
import * as T from 'three';
import { versier, maakEffect } from '../mallets.js';


/* ============================================================
   1. HET THEMA: andere kleuren of een ander speelvlak = een ander thema
   ============================================================ */
const THEMA = {
  vlak: null,                      // eigen beeld als speelvlak, bv. 'vlak.webp' (recht van boven). null = getekend door de code
  veld: '#2f8a35', veldDonker: '#247029', lijn: '#ffffff', goud: '#e8edf5', gloed: '#a9c4ff',
  hout: '#1b2f6b', steen: '#39415a', grond: '#2d742f', doek1: '#2347b8', doek2: '#a81c46',
  jij: MIJN.kleur, hij: LEVEL.stijl[0], lucht: ['#050a1e', '#0d1a3c', '#24345f']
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
/* ============================================================
   3. TONEEL EN LICHT
   ============================================================ */
const doek = $('doek'), r3 = new T.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
r3.toneMapping = T.ACESFilmicToneMapping; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap;
const toneel = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .3, 160); toneel.fog = new T.Fog('#0c1734', 45, 140);
// omgeving die weerspiegelt in goud, lak en metaal
{ const o = new T.Scene(), p = (kl, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(kl).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); };
  o.background = new T.Color('#0d0a14'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; p('#dfe9ff', 7, Math.cos(a) * 9, 2.2, Math.sin(a) * 9, .9, 2); } p('#8aa4ff', .5, 2, 10, -3, 7, 7); p('#ffffff', 3, -4, 8, 5, 5, 2);
  toneel.environment = new T.PMREMGenerator(r3).fromScene(o, .03).texture; }
const hemel = new T.HemisphereLight('#c3d2ff', '#4f7a52', 1.7), maan = new T.SpotLight('#f4f7ff', 900, 60, .62, .55, 2); maan.position.set(-5, 19, 5); maan.target.position.set(0, 0, 0); maan.castShadow = true; maan.shadow.mapSize.set(1024, 1024); maan.shadow.bias = -.0006; maan.shadow.normalBias = .03; maan.shadow.camera.near = 8; maan.shadow.camera.far = 32;
const zon = new T.DirectionalLight('#dbe6ff', 1.5); zon.position.set(-30, 17, 14); toneel.add(hemel, maan, maan.target, zon);
const vuurlicht = [[-6.2, -6], [6.2, -6], [-6.2, 4], [6.2, 4]].map(([x, z]) => { const l = new T.PointLight('#dfe8ff', 60, 30, 1.7); l.position.set(x * 1.2, 6.5, z); toneel.add(l); return l; });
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
const vlakDoek = maak(1024, 1740, (x, w, h) => {      // het speelvlak: een voetbalveld in gemaaide banen
  const n = 14, px = w / (E * 2); for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? THEMA.veld : THEMA.veldDonker; x.fillRect(0, i * h / n, w, h / n + 1); }
  for (let i = 0; i < 60000; i++) { x.fillStyle = kans() < .5 ? '#06260a2e' : '#b9f09a1c'; x.fillRect(kans() * w, kans() * h, 1.4, 3 + kans() * 5); }
  const g = x.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, h * .62); g.addColorStop(0, '#0000'); g.addColorStop(1, '#00120766'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = x.fillStyle = THEMA.lijn; x.lineWidth = 9; x.shadowColor = '#ffffff70'; x.shadowBlur = 8; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 1.25 * px, 0, 7); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 15, 0, 7); x.fill();
  for (const s of [0, 1]) { x.save(); if (s) { x.translate(w, h); x.rotate(Math.PI); } x.strokeRect(w / 2 - 2.75 * px, -20, 5.5 * px, 2.15 * px + 20); x.strokeRect(w / 2 - 2.05 * px, -20, 4.1 * px, .85 * px + 20); x.beginPath(); x.arc(w / 2, 1.5 * px, 9, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2, 1.5 * px, 1.1 * px, .632, Math.PI - .632); x.stroke(); x.restore(); }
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
// echte voetbaldoeltjes: witte palen, lat en net
{ const net = tex(maak(256, 256, x => { x.strokeStyle = '#ffffffcc'; x.lineWidth = 7; for (let i = 0; i <= 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } }), 3, 1), nm = new T.MeshBasicMaterial({ map: net, transparent: true, side: T.DoubleSide, depthWrite: false, color: '#cfd8ea', opacity: .75 }), pm = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .25, clearcoat: 1, emissive: '#8a94a8', emissiveIntensity: .5 });
  for (const k of [-1, 1]) { const z = k * (F + .07), b = GD + .07, lat = zet(new T.CylinderGeometry(.075, .075, b * 2 + .15, 14), pm, 0, .95, z); lat.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { zet(new T.CylinderGeometry(.075, .075, 1, 14), pm, s * b, .45, z).castShadow = true; const zij = new T.BufferGeometry(); zij.setAttribute('position', new T.Float32BufferAttribute([s * b, 0, z, s * b, .95, z, s * b, .3, z + k * .75], 3)); zij.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0, 1, .4, .3], 2)); zet(zij, nm); } const n = zet(new T.PlaneGeometry(b * 2, Math.hypot(.65, .75)), nm, 0, .625, z + k * .375); n.rotation.x = -k * Math.atan2(.75, .65); } }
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
const P1 = pusher(THEMA.jij, '#fff0c8'), P2 = pusher(BOT.kleur, BOT.metaal, BOT.gloed), PK = new T.Group(); { const r = PR / 100, bal = tex(maak(256, 256, x => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); const vijf = (a, b, m, q) => { x.beginPath(); for (let i = 0; i < 5; i++) x.lineTo(a + Math.cos(q + i * 1.2566) * m, b + Math.sin(q + i * 1.2566) * m); x.fill(); }; x.fillStyle = x.strokeStyle = '#14171f'; x.lineWidth = 6; vijf(0, 0, 40, -Math.PI / 2); for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + i * 1.2566; x.beginPath(); x.moveTo(Math.cos(q) * 40, Math.sin(q) * 40); x.lineTo(Math.cos(q) * 82, Math.sin(q) * 82); x.stroke(); vijf(Math.cos(q) * 118, Math.sin(q) * 118, 40, q + Math.PI); } }));
  PK.add(draai([[0, .02], [r - .03, .02], [r, .05], [r, .11], [r - .03, .14]], std({ color: '#f5f5f5', roughness: .4 }))); const dop = new T.Mesh(new T.CircleGeometry(r - .025, 40), std({ map: bal, roughness: .35 })); dop.rotation.x = -Math.PI / 2; dop.position.y = .142; PK.add(dop); PK.children.forEach(m => { m.castShadow = true; }); }
versier(T, P2, BOT.soort);
const kopie = [P1, P2, PK].map(p => { const k = p.clone(true); k.scale.y = -1; k.traverse(m => { m.castShadow = false; if (m.material) { m.material = m.material.clone(); m.material.side = T.BackSide; } }); toneel.add(p, k); return k; });
const onder = [THEMA.jij, THEMA.hij, '#ffe9b0'].map((kl, i) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: gloedTex, color: kl, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(i < 2 ? 2.3 : 1.5); m.renderOrder = 2; toneel.add(m); return m; });
const spoor = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(onder[2].geometry, onder[2].material.clone()); m.rotation.x = -Math.PI / 2; m.scale.setScalar(.25 + i * .045); m.renderOrder = 2; toneel.add(m); return { m, x: 0, z: 0 }; });

/* ============================================================
   6. HET DECOR: een groot voetbalstadion bij avond
   Alles ligt rond een rechthoek met ronde hoeken. "uit" = hoe ver iets buiten de rand van het gras staat.
   ============================================================ */
const OA = 10.6, OB = 14.2, ROND = 2 / 2.7, plekken = [], macht = v => Math.sign(v) * Math.abs(v) ** ROND, plek = (t, uit) => [(OA + uit) * macht(Math.cos(t)), (OB + uit) * macht(Math.sin(t))];
function loft(profiel, mat, van = 0, tot = Math.PI * 2, tegel = 4, seg = 200) {     // trekt een zijaanzicht [uit, hoogte] rond het veld
  const p = [], u = [], ix = [], l = [0]; for (let i = 1; i <= seg; i++) { const [a, b] = plek(van + (tot - van) * i / seg, 5), [q, w] = plek(van + (tot - van) * (i - 1) / seg, 5); l.push(l[i - 1] + Math.hypot(a - q, b - w)); }
  let v = 0; for (let j = 0; j < profiel.length - 1; j++) { const [o1, y1] = profiel[j], [o2, y2] = profiel[j + 1], v2 = v + Math.hypot(o2 - o1, y2 - y1) / tegel, st = p.length / 3; for (let i = 0; i <= seg; i++) { const t = van + (tot - van) * i / seg, [a, b] = plek(t, o1), [q, w] = plek(t, o2); p.push(a, y1, b, q, y2, w); u.push(l[i] / tegel, v, l[i] / tegel, v2); if (i < seg) { const k = st + i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } v = v2; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = zet(g, mat); m.lengte = l[seg]; return m;
}
function rondom(uit, n) {                            // n plaatsen op gelijke afstand, met de draaihoek naar het midden
  const N = 1440, l = [0], pt = i => plek(i * 2 * Math.PI / N, uit); for (let i = 1; i <= N; i++) { const [x, z] = pt(i), [q, w] = pt(i - 1); l.push(l[i - 1] + Math.hypot(x - q, z - w)); }
  let k = 0; return Array.from({ length: n }, (_, i) => { const s = l[N] * (i + .5) / n; while (l[k + 1] < s) k++; const [x, z] = pt(k + .5), [a, b] = pt(k), [q, w] = pt(k + 1), t = (k + .5) * 2 * Math.PI / N; let nx = -(w - b), nz = q - a; if (nx * x + nz * z > 0) { nx = -nx; nz = -nz; } return { x, z, t, hoek: Math.atan2(nx, nz) }; });
}
const hulp = new T.Object3D(), veel = (geo, mat, lijst, f) => { const m = new T.InstancedMesh(geo, mat, lijst.length); lijst.forEach((p, i) => { hulp.position.set(p.x, 0, p.z); hulp.rotation.set(0, p.hoek || 0, 0); hulp.scale.set(1, 1, 1); f(hulp, p, i); hulp.updateMatrix(); m.setMatrixAt(i, hulp.matrix); }); m.frustumCulled = false; toneel.add(m); return m; };
const beide = o => std({ side: T.DoubleSide, ...o }), beton = beide({ color: '#8d93a3', roughness: .9 }), wit = std({ color: '#f4f6fa', roughness: .4 }), donker = std({ color: '#10141f', roughness: .6, metalness: .3 });
// het gras rond de tafel, in banen gemaaid
{ const g = zet(new T.PlaneGeometry(60, 60), std({ map: tex(maak(512, 512, (x, w, h) => { for (let i = 0; i < 2; i++) { x.fillStyle = i ? '#3c8a3a' : '#2d742f'; x.fillRect(0, i * 256, w, 256); } for (let i = 0; i < 22000; i++) { x.fillStyle = kans() < .5 ? '#0b2a0d30' : '#a6e08a22'; x.fillRect(kans() * w, kans() * h, 1.5, 4); } }), 11, 11), roughness: 1 }), 0, -2.1, 0); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; }
// de tribunes: drie ringen met zitjes
const GAT = .2, ringen = [[.9, -1.1, .42, .8, 8, Math.PI / 2 + GAT, Math.PI * 2.5 - GAT], [6.1, 4.3, .58, .8, 8, 0, Math.PI * 2], [11.2, 10.9, .74, .78, 8, 0, Math.PI * 2]];
const zitjes = maak(256, 128, (x, w, h) => { x.fillStyle = '#5a6070'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(i * 32 + 4, 20, 24, 84, 7); x.fill(); x.fillStyle = '#0003'; x.fillRect(i * 32 + 4, 74, 24, 8); } });
const stoelen = [];
ringen.forEach(([o0, y0, h, d, n, van, tot], r) => { const p = [[o0, y0 - 1.1], [o0, y0]]; let o = o0, y = y0; for (let i = 0; i < n; i++) { if (i) y += h; p.push([o, y]); stoelen.push([o + d * .45, y, r, i]); o += d; p.push([o, y]); } loft(p, beide({ color: ['#2b4bb0', '#9c1f45', '#2b4bb0'][r], map: tex(zitjes, 1, 1), roughness: .7 }), van, tot, 2.2); loft([[o, y], [o, y + 2.6]], donker, van, tot); });
loft([[17.6, -2], [18.6, 20.4]], beton);
// het dak met een lichte onderkant en een open midden
loft([[18.8, 20.4], [7.6, 19.2], [7.6, 18.7], [18.6, 19.6]], beide({ color: '#dfe5f0', roughness: .5 })); veel(new T.CylinderGeometry(.06, .06, 11.4, 6), wit, rondom(13, 44), h => { h.position.y = 19; h.rotateX(Math.PI / 2 - .09); });
// de spots aan het dak: deze gaan tijdens de show één voor één aan
const buiten = rondom(7.45, 34), spotTex = tex(maak(256, 96, x => { x.fillStyle = '#222'; x.fillRect(0, 0, 256, 96); for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) { const g = x.createRadialGradient(16 + i * 32, 16 + k * 32, 1, 16 + i * 32, 16 + k * 32, 15); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#ddd'); g.addColorStop(1, '#333'); x.fillStyle = g; x.fillRect(i * 32, k * 32, 32, 32); } }));
const gloedjes = [veel(new T.PlaneGeometry(2.1, .85), new T.MeshBasicMaterial({ map: spotTex, fog: false }), buiten, h => { h.position.y = 18.35; h.rotateX(.5); })]; buiten.forEach((p, i) => { gloedjes[0].setColorAt(i, new T.Color('#000')); p.halo = gloei('#cfe0ff', p.x * .985, 18.3, p.z * .985, 5.5); });
// lichtkranten: rond het gras en langs de tweede en derde ring
const krantDoek = maak(2048, 64, (x, w, h) => { x.fillStyle = '#050818'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; x.font = '800 50px "Saira Extra Condensed","Arial Narrow",sans-serif'; ['PUPVANH ARCADE', 'AIRHOCKEY', 'OLÉ OLÉ OLÉ', 'WHO SCORES?'].forEach((t, i) => { x.fillStyle = ['#ffd23d', '#ffffff', '#ff5c84', '#6ea2ff'][i]; x.fillText(t, 60 + i * 512, 34); }); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#2b5bff' : '#d4214f'; x.fillRect(i * 512, 8, 26, 48); } });
const kranten = [[[0, -2.05], [-.12, -1.15], .9, Math.PI / 2 + GAT, Math.PI * 2.5 - GAT], [[5.98, 3.5], [5.98, 4.2], .7, 0, Math.PI * 2], [[11.08, 10.1], [11.08, 10.8], .7, 0, Math.PI * 2]].map(([a, b, h, van, tot], i) => { const t = tex(krantDoek), m = loft([a, b], new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, fog: false }), van, tot, h); t.repeat.set(1 / 32, 1); m.t = t; m.r = i === 1 ? 1 : -1; return m; });
// de spelerstunnel
{ const z0 = OB + .7, l = 11, m = beide({ color: '#3a4258', roughness: .7 }); for (const s of [-1, 1]) { zet(new T.BoxGeometry(.2, 3, l), m, s * 1.6, -.6, z0 + l / 2); for (const y of [-1.2, .2]) zet(new T.BoxGeometry(.05, .07, l), new T.MeshBasicMaterial({ color: s > 0 ? '#ff3d6e' : '#4a7dff' }), s * 1.47, y, z0 + l / 2); } zet(new T.BoxGeometry(3.4, .25, l), m, 0, 1, z0 + l / 2); zet(new T.BoxGeometry(3.5, .5, .15), new T.MeshBasicMaterial({ color: '#101a3a' }), 0, 1.05, z0 - .05); for (let i = 0; i < 6; i++) zet(new T.BoxGeometry(2.2, .03, .12), new T.MeshBasicMaterial({ color: '#c9d8ff' }), 0, .86, z0 + 1 + i * 1.8); }
// publiek: samen vormen ze strepen in de clubkleuren
for (const [o, y, r, i] of stoelen) for (const p of rondom(o, Math.floor((OA + OB + 2 * o) * 3.5 / .82))) if (kans() < .84 && !(r === 0 && p.z > 0 && Math.abs(p.x) < 2.6)) { const q = new T.Vector3(p.x + (kans() - .5) * .16, y, p.z + (kans() - .5) * .16); q.k = kans() < .13 ? '#f3f3f3' : r === 1 && i > 2 && i < 5 ? '#ffd23d' : Math.floor(p.t / Math.PI * 22) % 2 ? '#2f58d8' : '#b3224e'; plekken.push(q); }
const lijf = new T.InstancedMesh(new T.CylinderGeometry(.15, .2, .62, 5), std({ roughness: .95 }), plekken.length), hoofd = new T.InstancedMesh(new T.SphereGeometry(.15, 6, 5), std({ roughness: .8 }), plekken.length), mat4 = new T.Matrix4(); lijf.frustumCulled = hoofd.frustumCulled = false; toneel.add(lijf, hoofd);
plekken.forEach((p, i) => { p.f = kans() * 2 + Math.atan2(p.z, p.x) * 4; lijf.setColorAt(i, new T.Color(p.k).multiplyScalar(.75 + kans() * .4)); hoofd.setColorAt(i, new T.Color(['#e0ac86', '#c68c64', '#8f5d3e', '#f0c6a4'][kans() * 4 | 0])); lijf.setMatrixAt(i, mat4.makeTranslation(p.x, p.y + .4, p.z)); hoofd.setMatrixAt(i, mat4.makeTranslation(p.x, p.y + .84, p.z)); });
function juich(hard) { const a = lijf.instanceMatrix.array, b = hoofd.instanceMatrix.array, w = tijd * (hard > .25 ? 9 : 1.6), k = rustig ? 0 : .03 + hard * .38; for (let i = 0; i < plekken.length; i++) { const p = plekken[i], s = Math.max(0, Math.sin(w + p.f)) * k; a[i * 16 + 13] = p.y + .4 + s; b[i * 16 + 13] = p.y + .84 + s; } lijf.instanceMatrix.needsUpdate = hoofd.instanceMatrix.needsUpdate = true; }
// flitsende gsm's in het publiek
const NF = 170, fp = new Float32Array(NF * 3), fk = new Float32Array(NF * 3), fl = new Float32Array(NF), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fk, 3)); const fm = new T.Points(fg, new T.PointsMaterial({ size: .75, map: gloedTex, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); fm.frustumCulled = false; toneel.add(fm);
function gsmFlitsen(dt, hoeveel) { for (let i = 0; i < NF; i++) { fl[i] = Math.max(0, fl[i] - dt * 3.2); if (!rustig && !fl[i] && Math.random() < dt * hoeveel) { fl[i] = 1; const p = plekken[Math.random() * plekken.length | 0]; fp.set([p.x, p.y + 1, p.z], i * 3); } fk.fill(fl[i] * fl[i], i * 3, i * 3 + 3); } fg.attributes.position.needsUpdate = fg.attributes.color.needsUpdate = true; }
// zwaaiende vlaggen
const vaanTex = [0, 1].map(k => tex(maak(256, 256, (x, w, h) => { for (let i = 0; i < 6; i++) { x.fillStyle = (i + k) % 2 ? '#2347b8' : '#a81c46'; x.fillRect(i * w / 6, 0, w / 6 + 1, h); } x.fillStyle = '#ffd23d'; x.fillRect(0, h * .4, w, h * .2); })));
const vaandels = [], vaan = (x, y, z, hoek, i) => { const m = zet(new T.PlaneGeometry(2.6, 1.9, 8, 6), std({ map: vaanTex[i % 2], side: T.DoubleSide, roughness: .85 }), x, y + 1.7, z); m.rotation.y = hoek; m.basis = m.geometry.attributes.position.array.slice(); m.f = i * 1.7; vaandels.push(m); const s = zet(new T.CylinderGeometry(.04, .04, 3.4, 6), wit, x, y + 1, z); s.rotation.y = hoek; s.translateX(-1.3); };
rondom(4, 10).forEach((p, i) => { if (!(p.z > 0 && Math.abs(p.x) < 4)) vaan(p.x, 1.4, p.z, p.hoek, i); }); rondom(10, 12).forEach((p, i) => { if (!(p.z < 0 && Math.abs(p.x) < 7)) vaan(p.x, 8.2, p.z, p.hoek, i); });
// het grote videoscherm
const PZ = -16.6; zet(new T.BoxGeometry(11.6, 4.8, .5), donker, 0, 7.3, PZ); for (const s of [-1, 1]) for (const k of [0, 1]) zet(new T.CylinderGeometry(.09, .09, 9.4, 8), wit, s * (4.4 + k * .5), .2, PZ - .3); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const b = zet(new T.CylinderGeometry(.04, .04, .9, 5), wit, s * 4.65, -3 + i * 1.3 + .3, PZ - .3); b.rotation.z = i % 2 ? .6 : -.6; }
const bordDoek = maak(1024, 384, () => {}), bordTex = tex(bordDoek), bordVlak = zet(new T.PlaneGeometry(11.2, 4.4), new T.MeshBasicMaterial({ map: bordTex, fog: false }), 0, 7.3, PZ + .27); let bordStand = '';
function scorebord() {
  const k = Math.ceil(klok), t = klok > 0 ? '0:' + String(k).padStart(2, '0') : 'gold', s = [jij.punten, hij.punten, t].join(); if (s === bordStand) return; bordStand = s; const x = bordDoek.getContext('2d'); x.shadowBlur = 0; x.fillStyle = '#16070a'; x.fillRect(0, 0, 1024, 384); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [w, px, y, m, kl] of [['You', 190, 70, 62, THEMA.jij], [BOT.naam, 800, 70, 62, THEMA.hij], [jij.punten, 190, 230, 230, THEMA.jij], [hij.punten, 820, 230, 230, THEMA.hij], [t, 506, 225, 120, '#fff3dc']]) { x.font = `800 ${m}px "Saira Extra Condensed","Arial Narrow",sans-serif`; x.fillStyle = x.shadowColor = kl; x.shadowBlur = 22; x.fillText(w, px, y, 400); } bordTex.needsUpdate = true;
}
// fakkels
const FAKKELS = [[-7.1, 6.4], [7.1, 6.4], [-7.1, 2.2], [7.1, 2.2], [-7.1, -2], [7.1, -2], [-7.1, -6.2], [7.1, -6.2], [-2.6, -11.2], [2.6, -11.2]];
const fakkels = FAKKELS.map(([x, z], i) => { zet(new T.CylinderGeometry(.26, .32, .6, 14), donker, x, -1.8, z); const vl = [0, 1, 2].map(k => { const s = new T.Sprite(new T.SpriteMaterial({ map: vlamTex, transparent: true, depthWrite: false, fog: false })); s.center.set(.5, .12); s.position.set(x, -1.5, z); toneel.add(s); return s; }); return { vl, halo: gloei('#ff7a22', x, -.4, z, 6), i, aan: 1, poef: 0 }; });
// nachtlucht
const luchtMat = new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: tex(maak(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h * .56); THEMA.lucht.forEach((k, i) => g.addColorStop([0, .55, 1][i], k)); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(235,242,255,${kans() * .8})`; const s = kans() * 1.6; x.fillRect(kans() * w, kans() * h * .46, s, s); } })) }), lucht = zet(new T.SphereGeometry(140, 32, 20), luchtMat); lucht.renderOrder = -1;
// zoeklichten: kegels licht vanaf de torens en de hoeken
const straalGeo = new T.ConeGeometry(1.3, 1, 24, 1, true); straalGeo.translate(0, -.5, 0); straalGeo.rotateX(-Math.PI / 2); { const p = straalGeo.attributes.position, k = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const a = p.getZ(i) > .5 || p.getZ(i) < -.5 ? .06 : 1; k.set([a, a, a], i * 3); } straalGeo.setAttribute('color', new T.BufferAttribute(k, 3)); }
const stralen = [[-8, 17, -19], [8, 17, -19], [-17, 17, 5], [17, 17, 5]].map(([x, y, z], i) => { const m = zet(straalGeo, new T.MeshBasicMaterial({ color: i % 2 ? '#5f8dff' : '#ff3d6e', vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.FrontSide, fog: false }), x, y, z), plas = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ map: gloedTex, color: m.material.color, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); plas.rotation.x = -Math.PI / 2; plas.renderOrder = 3; toneel.add(plas); for (const k of [.86, .72, .58, .44, .3, .16]) { const b = new T.Mesh(straalGeo, m.material); b.scale.set(k, k, 1); m.add(b); }      /* smalle kegels in elkaar = zachte rand */ return { m, plas }; });
// letters die op het speelvlak geprojecteerd worden
const letterDoek = maak(1024, 1740, () => {}), letterTex = tex(letterDoek), letters = new T.Mesh(new T.PlaneGeometry(E * 2, F * 2), new T.MeshBasicMaterial({ map: letterTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); letters.rotation.x = -Math.PI / 2; letters.position.y = .03; letters.renderOrder = 4; toneel.add(letters); let letterStand = '';
function projecteer(s, regels) { if (s === letterStand) return; letterStand = s; const x = letterDoek.getContext('2d'); x.clearRect(0, 0, 1024, 1740); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, y, m, kl] of regels) { x.font = `800 ${m}px "Saira Extra Condensed","Arial Narrow",sans-serif`; x.fillStyle = x.shadowColor = kl; x.shadowBlur = 40; x.fillText(t, 512, y, 940); } letterTex.needsUpdate = true; }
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
const V3 = (x, y, z) => new T.Vector3(x, y, z), vlucht = new T.CatmullRomCurve3([V3(0, -.6, 24), V3(0, -.5, 15.5), V3(1.5, 1.6, 12), V3(-4.5, 7, 10), V3()]), kijk = new T.CatmullRomCurve3([V3(0, -.2, 5), V3(0, 4, -8), V3(-1, 11, -16), V3(1, 3, -11), V3()]), oog = new T.Vector3(), blik = new T.Vector3();
let dimmen = 1, juichen = 0;
let effect = null;
function teken(dt) {
  const show = fase === 'show', s = sinds, goalNu = fase === 'goal', g = goalNu ? 1 - zacht((s - 1.4) / .6) : 0, eigen = scoorder === jij;
  for (const e of gebeurd) {
    if (e.soort === 'fakkel') { fakkels[e.x].poef = 1; spat(FAKKELS[e.x][0], -1.2, FAKKELS[e.x][1], 16, '#ffd9a0', 1.3, 11); } else if (e.soort === 'lamp') lampen[e.x].flits = 1; else if (e.soort === 'tel' || e.soort === 'start') { lampen.forEach(l => { l.flits = 1; }); if (e.soort === 'start') { fakkels.forEach(f => { f.poef = 1; }); juichen = .7; } }
    else if (e.soort === 'goal') { spat(e.x / 100, .3, e.y / 100, 110, eigen ? '#ffc04d' : '#ff5a86', 3.4, 9); fakkels.forEach(f => { f.poef = 1.4; }); juichen = eigen ? 1 : .35; for (let q = 0; q < (eigen ? 26 : 8); q++) spat((Math.random() - .5) * 13, 7 + Math.random() * 4, (Math.random() - .5) * 17, 8, ['#ffd23d', '#4a7dff', '#ff3d6e', '#ffffff'][q % 4], 1.6, 1, 2.2); }
    else { spat(e.x / 100, .15, e.y / 100, 3 + e.kracht * 14, e.soort === 'hij' ? '#ff6a90' : '#ffc66b', 1 + e.kracht * 3, 3); if (e.soort !== 'jij' && e.soort !== 'hij') { let b = lampen[0], bd = 1e9; for (const l of lampen) { const d = Math.hypot(l.x - e.x / 100, l.z - e.y / 100); if (d < bd) { bd = d; b = l; } } b.flits = Math.max(b.flits, .4 + e.kracht * .6); } }
  } gebeurd.length = 0;
  // hoe helder is de arena?
  const basis = show ? .03 + .62 * zacht((s - SHOW.bogen) / 1.7) - .3 * zacht((s - 3) / .4) + .65 * zacht((s - SHOW.tellen + .3) / 1.9) : 1 - .6 * g; dimmen += (basis - dimmen) * (show && s < .1 ? 1 : Math.min(1, dt * 14));
  hemel.intensity = 1.7 * dimmen; zon.intensity = 1.5 * dimmen; maan.intensity = 900 * dimmen; toneel.environmentIntensity = .15 + .6 * dimmen; luchtMat.color.setScalar(.12 + .88 * dimmen); bordVlak.material.color.setScalar(show ? zacht((s - 2.1) / .4) : 1);
  let vuurSom = 0; fakkels.forEach((f, i) => {
    const doel = show ? +(s > SHOW.fakkels + i * SHOW.fakkelStap) : 1; f.aan += (doel - f.aan) * (show && s < .1 ? 1 : Math.min(1, dt * 9)); f.poef = Math.max(0, f.poef - dt * 1.7); vuurSom += f.aan; const t = rustig ? 0 : tijd;
    f.vl.forEach((v, k) => { const w = Math.sin(t * (9 + k * 2.3) + i * 3 + k * 2), z = Math.min(1, f.poef) * f.aan * 2.3; v.scale.set((.62 - k * .13) * z, (1.4 - k * .27 + w * .16) * z, 1); v.material.rotation = Math.sin(t * (4 + k) + i + k) * .09; v.material.opacity = .5 * f.aan; }); f.halo.material.opacity = f.aan * Math.min(.6, f.poef * .6);
    
  });
  vuurlicht.forEach((l, i) => { l.intensity = 75 * dimmen; });
  const teamKleur = goalNu ? (eigen ? THEMA.jij : THEMA.hij) : THEMA.gloed;
  lampen.forEach((l, i) => { l.flits = Math.max(0, l.flits - dt * 2.2); let a = show ? +(s > SHOW.lampen + i * SHOW.lampStap) : 1; if (goalNu) a = rustig ? .8 : 1 - g * .85 * (.5 + .5 * Math.sin(s * 9 - i * .9)); const h = a * .8 + l.flits * .9; l.mat.color.set(teamKleur).lerp(WIT, .45).multiplyScalar(.08 + h * 1.5); l.vl.material.color.set(teamKleur); l.vl.material.opacity = h * .3; l.halo.material.color.set(teamKleur); l.halo.material.opacity = h * .5; });
  buiten.forEach((p, i) => { const van = Math.abs(p.t - Math.PI * 1.5 + (p.t < Math.PI / 2 ? Math.PI * 2 : 0)) / Math.PI;      /* 0 = achter het scherm, 1 = achter jou */
    let a = show ? zacht((s - SHOW.bogen - Math.floor(van * 9) / 9 * 1.5) / .08) : 1; if (goalNu) a = rustig ? 1 : 1 - g * .85 * (.5 + .5 * Math.sin(s * 8 - van * 14)); gloedjes[0].setColorAt(i, boogKleur.set(goalNu ? teamKleur : '#f1f5ff').multiplyScalar(.04 + a * 1.5)); p.halo.material.opacity = a * .5; }); gloedjes[0].instanceColor.needsUpdate = true;
  const kr = show ? zacht((s - 2.2) / .5) : 1; kranten.forEach(m => { m.t.offset.x = rustig ? 0 : tijd * .018 * m.r; m.material.color.setScalar(kr * (goalNu ? .75 + .5 * Math.sin(s * 9) * g : 1)); }); gsmFlitsen(dt, show ? 1.5 * zacht(s / .5) : goalNu ? 1.6 : .06);
  lijnMat.color.copy(lijnKleur.set(teamKleur)).multiplyScalar(show ? .05 + 1.1 * zacht((s - SHOW.lampen) / 1.1) : 1.1);
  const st = show ? zacht((s - SHOW.stralen[0]) / .4) * (1 - zacht((s - SHOW.stralen[1]) / .6)) : g * .8; stralen.forEach(({ m, plas }, i) => { m.visible = plas.visible = st > .01; if (!m.visible) return; const t = rustig ? 1 : tijd * 1.5 + i * 1.7, x = Math.sin(t) * 3, z = Math.sin(t * .8 + i * 2) * 5; m.lookAt(x, 0, z); m.scale.set(1, 1, m.position.distanceTo(proef.set(x, 0, z))); m.material.opacity = st * .075; plas.position.set(x, .02, z); plas.material.opacity = st * .55; if (goalNu) m.material.color.set(teamKleur); else m.material.color.set(i % 2 ? '#5f8dff' : '#ff3d6e'); });
  // pushers en puck (met spiegelbeeld)
  const val = goalNu ? Math.min(1.4, s * s * 14) : 0, uitY = goalNu ? klem(puck.y + puck.vy * Math.min(s, .12), -V.lang - 26, V.lang + 26) : puck.y, zicht = show ? zacht((s - 2.4) / .5) : 1;
  [[P1, jij], [P2, hij], [PK, puck]].forEach(([p, o], i) => { const y = (show ? (1 - zicht) * 3 : 0) - (i === 2 ? val : 0); p.position.set(o.x / 100, y, (i === 2 ? uitY : o.y) / 100); if (i < 2) { p.rotation.z = klem(-o.vx * .00005, -.08, .08); p.rotation.x = klem(o.vy * .00005, -.08, .08); } else p.rotation.y += dt * 3; kopie[i].position.set(p.position.x, -Math.max(0, y), p.position.z); p.visible = zicht > 0; kopie[i].visible = zicht > 0 && (i < 2 || !goalNu); onder[i].position.set(p.position.x, .014, p.position.z); onder[i].material.opacity = zicht * (i < 2 ? .42 : goalNu ? 0 : .4); });
  if (fase === 'spel') { const q = spoor.shift(); q.x = puck.x / 100; q.z = puck.y / 100; spoor.push(q); } spoor.forEach((q, i) => { q.m.position.set(q.x, .016, q.z); q.m.scale.setScalar(.25 + i * .045); q.m.material.opacity = fase === 'spel' && sinds > .3 ? i / 14 * .3 : 0; });
  // letters op het veld
  let zl = 0; const tl = Math.floor((s - SHOW.tellen) / SHOW.tik), tr = (s - SHOW.tellen) / SHOW.tik - tl;
  if (show && s >= SHOW.tellen && tl < 3) { projecteer('t' + tl, [[3 - tl, 880, 860, '#fff0cf']]); zl = 1 - tr * tr; letters.scale.setScalar(1.12 - .25 * tr); } else if (show && s > SHOW.namen) { projecteer('n', [['You', 1270, 420, THEMA.jij], [BOT.naam, 520, 330, THEMA.hij]]); zl = zacht((s - SHOW.namen) / .3) * (1 - zacht((s - SHOW.tellen + .3) / .3)); letters.scale.setScalar(1); } else if (goalNu) { projecteer('g' + eigen, [['Goal!', 880, 430, eigen ? THEMA.jij : THEMA.hij]]); zl = zacht(s / .12) * (1 - zacht((s - 1.5) / .4)); letters.scale.setScalar(1.2 - .2 * zacht(s / .2)); } else if (fase === 'spel' && klok <= 0) { projecteer('goud', [['Golden goal', 880, 190, '#ffd98a']]); zl = .45; letters.scale.setScalar(1); }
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
try { await Promise.race([Promise.all([document.fonts.load('800 60px "Saira Extra Condensed"', 'Jij'), document.fonts.load('600 30px "Saira Extra Condensed"', 'Jij')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
bordStand = ''; naar('menu'); window.proef = { teken, bordHtml, r3 }; requestAnimationFrame(lus);
