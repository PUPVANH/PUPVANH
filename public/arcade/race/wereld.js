// ============================================================
//  DE WERELD: weg, stadion, licht, lucht
//  Hier wordt alleen getekend. Rijden zit in game.js.
// ============================================================
"use strict";

const doekje = (b, h, f) => { const c = document.createElement("canvas"); c.width = b; c.height = h; f(c.getContext("2d"), b, h); return c; };
const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
let _z = 11; const kans = () => (_z = (_z * 16807) % 2147483647) / 2147483647;

// Trekt een doorsnede (rij van [zijwaarts, hoogte]) langs de baan
function trek(route, vorm, mat, { van = 0, tot = route.rondeLengte || route.punten.length - 1, uvLengte = 1, los = 0 } = {}) {
  const pos = [], uv = [], idx = [], L = route.punten; let rij = -1;
  for (let i = van; i <= tot; i++) {
    const q = L[i], goed = q.vast; if (!goed) { rij = -1; continue; }
    const basis = pos.length / 3;
    vorm.forEach(([a, h, u], k) => { pos.push(q.p.x + q.r.x * a + q.n.x * (h + los), q.p.y + q.r.y * a + q.n.y * (h + los), q.p.z + q.r.z * a + q.n.z * (h + los)); uv.push(u === undefined ? k / (vorm.length - 1) : u, (i - van) / uvLengte); });
    if (rij >= 0) for (let k = 0; k < vorm.length - 1; k++) idx.push(rij + k, rij + k + 1, basis + k, basis + k, rij + k + 1, basis + k + 1);
    rij = basis;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

function maakWereld(route, BAAN, model) {
  const neon = BAAN.wereld === "neon" ? model : null, stad = BAAN.wereld === "stad" ? model : null, spa = BAAN.wereld === "spa" ? model : null, nacht = neon || spa;
  const scene = new THREE.Scene(), klok = [];
  scene.fog = new THREE.Fog("#3a4a63", 200, 950);

  // --- Lucht: laatste avondlicht ---
  const luchtKleur = nacht ? `vec3 lucht(vec3 d){ float h=max(d.y,0.); vec3 k=mix(vec3(.30,.05,.16),vec3(.05,.07,.16),smoothstep(0.,.16,h)); k=mix(k,vec3(.008,.014,.04),smoothstep(.12,.6,h)); float w=max(0.,dot(normalize(d.xz+1e-4),normalize(vec2(-1.,.15)))); return mix(k,k+vec3(.0,.09,.13)*(1.-smoothstep(0.,.3,h)),w); }` : `vec3 lucht(vec3 d){ float h=max(d.y,0.); vec3 k=mix(vec3(.95,.46,.2),vec3(.42,.36,.42),smoothstep(0.,.13,h)); k=mix(k,vec3(.07,.17,.33),smoothstep(.08,.38,h)); k=mix(k,vec3(.015,.04,.11),smoothstep(.35,1.,h)); float w=max(0.,dot(normalize(d.xz+1e-4),normalize(vec2(-1.,.15)))); return mix(k*.62,k*1.15,w); }`;
  const koepel = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 d; ${luchtKleur} float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec3 n=normalize(d); vec3 k=lucht(n); vec2 g=floor(n.xz/(n.y+.3)*160.); k+=step(.9965,r(g))*smoothstep(.25,.7,n.y)*.55; gl_FragColor=vec4(pow(k,vec3(.4545)),1.); }` }));
  koepel.renderOrder = -1; scene.add(koepel);

  // Een eenvoudige kopie van de lucht met lampen, voor weerspiegelingen op de lak
  const spiegel = new THREE.Scene();
  spiegel.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `varying vec3 d; ${luchtKleur} void main(){ vec3 n=normalize(d); vec3 k=n.y<0.?vec3(.03,.045,.04):lucht(n)*1.1; gl_FragColor=vec4(k,1.); }` })));
  for (let i = 0; i < 8; i++) { const h = i / 8 * 6.283 + .3, m = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), new THREE.MeshBasicMaterial({ color: nacht ? [new THREE.Color(1, 9, 13), new THREE.Color(13, 1.5, 8), new THREE.Color(2.5, 2.2, 6)][i % 3] : new THREE.Color(14, 14.5, 15), side: THREE.DoubleSide })); m.position.set(Math.cos(h) * 30, 17, Math.sin(h) * 30); m.lookAt(0, 0, 0); spiegel.add(m); }

  // --- Licht ---
  scene.add(nacht ? new THREE.HemisphereLight("#8fb4ff", "#5a3a78", 1.15) : new THREE.HemisphereLight("#a9c2e8", "#66756f", 1.25));
  const zon = new THREE.DirectionalLight(nacht ? "#cfe0ff" : "#fff4e2", nacht ? 1.7 : 2.6); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048);
  Object.assign(zon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 }); zon.shadow.bias = -.0004; zon.shadow.normalBias = .05; scene.add(zon, zon.target);

  const stadion = !model, einde = route.rondeLengte || route.punten.length;
  // --- Grasveld ---
  const doos = new THREE.Box3(); route.punten.forEach(q => doos.expandByPoint(q.p));
  const mid = doos.getCenter(V3()), bx = (doos.max.x - doos.min.x) / 2 + 42, bz = (doos.max.z - doos.min.z) / 2 + 42; mid.y = 0; koepel.position.copy(mid);
  const gras = tex(doekje(512, 512, (g) => {
    g.fillStyle = "#3e6e2f"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#4b7f38"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 16000; i++) { g.fillStyle = ["#2f5a25", "#5c9145", "#467935"][i % 3]; g.globalAlpha = .4; g.fillRect(kans() * 512, kans() * 512, 1.5, 4); }
  }), 48, 48);
  const veld = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: gras, roughness: 1, envMapIntensity: .3 })); veld.rotation.x = -Math.PI / 2; veld.position.copy(mid); veld.receiveShadow = true; if (stadion) scene.add(veld);

  // --- De weg ---
  const H = route.half, W = H + (route.kerb || 0);           // H = rand van het asfalt, W = plaats van de muur
  const asfalt = tex(doekje(1024, 1024, (g, b, h) => {
    g.fillStyle = "#50535a"; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 42000; i++) { const v = 55 + kans() * 70; g.fillStyle = `rgba(${v},${v},${v + 5},.55)`; const m = 1 + kans() * 2; g.fillRect(kans() * b, kans() * h, m, m); }
    for (const x of [.33, .42, .58, .67]) { const q = g.createLinearGradient((x - .035) * b, 0, (x + .035) * b, 0); q.addColorStop(0, "rgba(15,15,18,0)"); q.addColorStop(.5, "rgba(15,15,18,.4)"); q.addColorStop(1, "rgba(15,15,18,0)"); g.fillStyle = q; g.fillRect((x - .035) * b, 0, .07 * b, h); }
    g.strokeStyle = "rgba(20,20,24,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 2); g.lineTo(b, 2); g.stroke();
    g.fillStyle = "#e9ebee"; g.fillRect(.055 * b, 0, 9, h); g.fillRect(.945 * b - 9, 0, 9, h);
    g.globalAlpha = .75; for (let i = 0; i < 2; i++) g.fillRect(b / 2 - 5, i * h / 2 + 60, 10, h / 4);
    g.globalAlpha = 1; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#eceff2" : "#d2382b"; g.fillRect(0, i * h / 8, .032 * b, h / 8); g.fillRect(.968 * b, i * h / 8, .032 * b, h / 8); }
  }));
  const plassen = nacht && tex(doekje(512, 512, (g, b, h) => { g.fillStyle = "rgb(0,105,0)"; g.fillRect(0, 0, b, h); for (let i = 0; i < 16; i++) { const x = kans() * b, y = kans() * h, m = 60 + kans() * 90, q = g.createRadialGradient(x, y, 0, x, y, m); q.addColorStop(0, "rgba(0,48,0,.8)"); q.addColorStop(1, "rgba(0,105,0,0)"); g.fillStyle = q; g.fillRect(x - m, y - m, 2 * m, 2 * m); } }));
  if (plassen) plassen.colorSpace = THREE.NoColorSpace;
  scene.add(trek(route, Array.from({ length: 13 }, (_, i) => [-H + 2 * H * i / 12, 0, i / 12]), new THREE.MeshStandardMaterial({ map: asfalt, roughness: nacht ? 1 : .62, roughnessMap: plassen || null, metalness: nacht ? .25 : .05, envMapIntensity: nacht ? 1.1 : .6, color: nacht ? "#8f98ad" : "#ffffff", emissive: "#ffffff", emissiveMap: asfalt, emissiveIntensity: nacht ? .17 : .09 }), { uvLengte: 16 }));
  const beton = new THREE.MeshStandardMaterial({ color: nacht ? "#20242f" : "#7f8894", roughness: nacht ? .45 : .8, side: THREE.DoubleSide, envMapIntensity: .5 });
  const bak = trek(route, [[W, 0], [W + .5, 0], [W + .5, -.9], [-W - .5, -.9], [-W - .5, 0], [-W, 0]], beton); bak.castShadow = true; scene.add(bak);
  const reling = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .45, metalness: .35, map: tex(doekje(512, 64, g => { g.fillStyle = nacht ? "#1b1f2b" : "#e4e8ec"; g.fillRect(0, 0, 512, 64); g.fillStyle = nacht ? "#d81e7a" : "#1a5fae"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 128, 64); g.lineTo(i * 128 + 40, 0); g.lineTo(i * 128 + 88, 0); g.lineTo(i * 128 + 48, 64); g.fill(); } })) });
  reling.map.rotation = Math.PI / 2; if (nacht) { reling.emissiveMap = reling.map; reling.emissive.set("#ffffff"); reling.emissiveIntensity = .55; }
  for (const k of [-1, 1]) {
    const r = trek(route, [[k * W, .02], [k * (W + .1), .85], [k * (W + .4), .85], [k * (W + .5), 0]], reling, { uvLengte: 8 }); r.castShadow = true; scene.add(r);
    scene.add(trek(route, [[k * (W + .1), .87], [k * (W + .4), .87]], new THREE.MeshBasicMaterial({ color: nacht ? (k < 0 ? "#19f0ff" : "#ff2fa0") : k < 0 ? "#7fdcff" : "#ffd98a", side: THREE.DoubleSide, toneMapped: false })));
  }
  if (route.kerb) {                                          // brede kerbstones tussen de weg en de muur
    const kt = tex(doekje(128, 256, g => { for (let i = 0; i < 4; i++) { const v = g.createLinearGradient(0, i * 64, 0, i * 64 + 64); const [a, b] = i % 2 ? ["#f2f4f6", "#c3c8ce"] : ["#dc3a2c", "#a32419"]; v.addColorStop(0, a); v.addColorStop(.75, a); v.addColorStop(1, b); g.fillStyle = v; g.fillRect(0, i * 64, 128, 64); } }));
    for (const k of [-1, 1]) scene.add(trek(route, k < 0 ? [[-W, .1], [-H - .25, .1], [-H, .01]] : [[H, .01], [H + .25, .1], [W, .1]], new THREE.MeshStandardMaterial({ map: kt, roughness: .55, envMapIntensity: .5 }), { uvLengte: 5 }));
  }
  // Schans: gestreepte strook, zodat je hem ziet aankomen
  const L = route.punten, streep = new THREE.MeshStandardMaterial({ roughness: .6, map: tex(doekje(256, 256, g => { g.fillStyle = "#f2c21c"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#1b1c20"; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(128, i * 128 + 64); g.lineTo(256, i * 128); g.lineTo(256, i * 128 + 64); g.lineTo(128, i * 128 + 128); g.lineTo(0, i * 128 + 64); g.fill(); } })) });
  for (let i = 1; i < einde; i++) if (L[i].soort === "schans" && L[i - 1].soort !== "schans") { let e = i; while (L[e + 1].soort === "schans" && L[e + 1].vast) e++; scene.add(trek(route, [[-H * .86, 0], [H * .86, 0]], streep, { van: i, tot: e, uvLengte: 7, los: .025 })); }

  // Boosts
  const pijl = tex(doekje(256, 256, g => { g.fillStyle = "#07364a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#5ff0ff"; g.lineWidth = 34; g.beginPath(); g.moveTo(30, 60); g.lineTo(128, 160); g.lineTo(226, 60); g.stroke(); g.lineWidth = 8; g.strokeRect(4, -20, 248, 300); }));
  for (const b of route.boosts) if (b.van < einde) scene.add(trek(route, [[b.plek - 2.2, 0], [b.plek + 2.2, 0]], new THREE.MeshBasicMaterial({ map: pijl, toneMapped: false }), { van: b.van, tot: b.tot, uvLengte: 4.4, los: .03 }));
  klok.push(t => pijl.offset.y = -t * 1.8 % 1);

  // Pijlers onder hoge stukken
  const pijlers = [];
  if (stad) for (let i = 10; i < einde; i += 20) {            // pijlers onder de brug, tot op de straat
    const q = L[i]; if (q.hoogte < 5 || q.n.y < .8 || !q.vast || q.soort === "looping") continue;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1.1, q.hoogte, 12), beton); m.position.copy(q.p); m.position.y -= q.hoogte / 2 + .7; m.castShadow = true; scene.add(m);
  }
  if (stadion) for (let i = 10; i < L.length; i += 16) { const q = L[i]; if (!q.vast || q.soort === "looping" || q.p.y < 3 || q.n.y < .5) continue; if (L.some((o, j) => Math.abs(i - j) > 40 && o.p.y < q.p.y - 2 && Math.hypot(o.p.x - q.p.x, o.p.z - q.p.z) < 2 * W + 1)) continue; pijlers.push(q); }
  for (const q of pijlers) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1, q.p.y - .5, 12), beton); m.position.set(q.p.x, (q.p.y - .8) / 2, q.p.z); m.castShadow = true; scene.add(m); }

  // Poorten
  const staal = new THREE.MeshStandardMaterial({ color: "#2a3340", metalness: .6, roughness: .35 }), basis = new THREE.Matrix4();
  const lichtstraal = (kleur, q, z) => {                      // hoge lichtstraal naast de finish
    const c = doekje(8, 128, g => { const v = g.createLinearGradient(0, 128, 0, 0); v.addColorStop(0, "rgba(255,255,255,.75)"); v.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = v; g.fillRect(0, 0, 8, 128); });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .8, 75, 16, 1, true), new THREE.MeshBasicMaterial({ map: tex(c), color: kleur, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.copy(q.p).addScaledVector(q.r, z); m.position.y += 37; scene.add(m);
  };
  const eindpoort = (i, woord) => {                           // grote geblokte finish, met strepen op de weg ervoor
    const q = L[i], blokjes = (b, h, nx, ny) => doekje(b, h, g => { for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { g.fillStyle = (x + y) % 2 ? "#0f1115" : "#f7f8fa"; g.fillRect(x * b / nx, y * h / ny, b / nx + 1, h / ny + 1); } });
    const c = blokjes(2048, 512, 32, 8), g = c.getContext("2d"); g.fillStyle = "#d2382b"; g.fillRect(0, 128, 2048, 256); g.fillStyle = "#fff"; g.font = 'italic 800 250px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(woord, 1024, 266, 1900);
    const groep = new THREE.Group(), vlak = new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false }), zij = new THREE.MeshBasicMaterial({ map: tex(blokjes(64, 640, 2, 20)), toneMapped: false });
    for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 13, 1.6), zij); p.position.set(k * (W + 1.7), 6.2, 0); groep.add(p); lichtstraal(k < 0 ? "#ff4a3c" : "#ffffff", q, k * (W + 1.7)); }
    const balk = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 5, 4.6, 1.4), [staal, staal, staal, staal, vlak, vlak]); balk.position.y = 12; groep.add(balk);
    basis.makeBasis(q.r, q.n, q.t.clone().negate()); groep.quaternion.setFromRotationMatrix(basis); groep.position.copy(q.p); scene.add(groep);
    scene.add(trek(route, [[-H, 0, 0], [H, 0, 1]], new THREE.MeshBasicMaterial({ map: tex(blokjes(512, 512, 8, 8)), color: "#d8dbe0" }), { van: Math.max(0, i - 5), tot: i + 7, uvLengte: 2 * H, los: .025 }));
    if (!route.rondes) for (const m of [100, 200]) { const v = L[i - m]; if (!v || !v.vast) continue;            // afstandsborden
      const d = doekje(256, 160, g => { g.fillStyle = "#d2382b"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#fff"; g.font = 'italic 800 120px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(m + " m", 128, 86, 230); });
      for (const k of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshBasicMaterial({ map: tex(d), side: THREE.DoubleSide, toneMapped: false })); basis.makeBasis(v.r, v.n, v.t.clone().negate()); b.quaternion.setFromRotationMatrix(basis); b.position.copy(v.p).addScaledVector(v.r, k * (W + 2.6)).addScaledVector(v.n, 3); scene.add(b); } }
  };
  const poort = (i, woord, kleur) => {
    const q = L[i], g = new THREE.Group(), c = doekje(1024, 128, x => { x.fillStyle = kleur; x.fillRect(0, 0, 1024, 128); x.fillStyle = "#fff"; x.font = 'italic 800 96px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(woord, 512, 70); });
    for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.7, 7, .7), staal); p.position.set(k * (W + 1), 3.2, 0); p.castShadow = true; g.add(p); }
    const balk = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 2.8, 1.9, .8), [staal, staal, staal, staal, ...[0, 1].map(() => new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false }))]); balk.position.y = 7; balk.castShadow = true; g.add(balk);
    basis.makeBasis(q.r, q.n, q.t.clone().negate()); g.quaternion.setFromRotationMatrix(basis); g.position.copy(q.p); scene.add(g);
    const blok = tex(doekje(64, 64, x => { x.fillStyle = "#f4f4f4"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#17181b"; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); }), 7, 1);
    if (woord !== "CHECKPOINT") scene.add(trek(route, [[-H, 0, 0], [H, 0, 1]], new THREE.MeshStandardMaterial({ map: blok, roughness: .6 }), { van: i - 1, tot: i + 1, uvLengte: 2, los: .02 }));
  };
  route.rondes ? eindpoort(route.start + 5, "START / FINISH") : poort(route.start + 5, "START", "#1f7a4d"); route.poorten.forEach(i => { if (i < einde) poort(i, "CHECKPOINT", "#1a5fae"); }); if (!route.rondes) eindpoort(route.finish, "FINISH");

  if (stadion) {
  // --- Tribunes rond het veld ---
  const publiek = doekje(1024, 512, (g, b, h) => {
    g.fillStyle = "#1c2531"; g.fillRect(0, 0, b, h);
    for (let r = 0; r < 24; r++) { const y = r * h / 24; g.fillStyle = "#2b3746"; g.fillRect(0, y + 17, b, 5);
      for (let x = 0; x < b; x += 11) { if (x % 256 < 16) { g.fillStyle = "#596879"; g.fillRect(x, y, 11, 22); continue; } if (kans() < .14) continue;
        g.fillStyle = ["#d2382b", "#e9ebee", "#1a5fae", "#f2c21c", "#3b4552", "#8fa3b8", "#26303c"][Math.floor(kans() * 7)]; const j = kans() * 3; g.fillRect(x + 1, y + 7 + j, 8, 10); g.fillStyle = ["#e8b893", "#b57f58", "#7a4f36"][Math.floor(kans() * 3)]; g.beginPath(); g.arc(x + 5, y + 5 + j, 3.2, 0, 7); g.fill(); } }
  });
  const reclame = doekje(2048, 128, g => { ["#d2382b", "#10253b", "#f2c21c", "#1a5fae"].forEach((k, i) => { g.fillStyle = k; g.fillRect(i * 512, 0, 512, 128); g.fillStyle = i === 2 ? "#17181b" : "#fff"; g.font = 'italic 800 92px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["PUPVANH", "VOLGAS", "PUPVANH", BAAN.naam.toUpperCase()][i], i * 512 + 256, 70, 480); }); });
  const donker = new THREE.MeshStandardMaterial({ color: "#3a4757", roughness: .7, side: THREE.DoubleSide }), diep = 46, hoog = 27;
  for (const [hoek, l, af] of [[0, bx, bz], [Math.PI, bx, bz], [Math.PI / 2, bz, bx], [-Math.PI / 2, bz, bx]]) {
    const g = new THREE.Group(), b = 2 * l - 6, vlak = (w, h, m, y, z, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(0, y, z); p.rotation.x = rx; g.add(p); return p; };
    vlak(b, Math.hypot(diep, hoog), new THREE.MeshStandardMaterial({ map: tex(publiek, Math.round(b / 42), 1), roughness: 1, emissive: "#ffffff", emissiveMap: tex(publiek, Math.round(b / 42), 1), emissiveIntensity: .28 }), 3 + hoog / 2, -diep / 2, -Math.atan2(diep, hoog));
    vlak(b, 3, new THREE.MeshBasicMaterial({ map: tex(reclame, Math.round(b / 48), 1), toneMapped: false }), 1.5, .05);
    vlak(b, 12, donker, 3 + hoog + 5, -diep);
    const dak = new THREE.Mesh(new THREE.BoxGeometry(b + 4, 1.2, 36), donker); dak.position.set(0, hoog + 15, -diep + 14); dak.rotation.x = .1; g.add(dak);
    const led = new THREE.Mesh(new THREE.BoxGeometry(b, .5, .3), new THREE.MeshBasicMaterial({ color: "#dff1ff", toneMapped: false })); led.position.set(0, hoog + 12.6, -diep + 31.8); g.add(led);
    for (let x = -b / 2 + 12; x < b / 2; x += 34) { const p = new THREE.Mesh(new THREE.BoxGeometry(.9, 14, .9), donker); p.position.set(x, hoog + 8, -diep + 2); g.add(p); }
    g.rotation.y = hoek; g.position.copy(mid).add(V3(-Math.sin(hoek) * af, 0, -Math.cos(hoek) * af)); scene.add(g);
  }
  }
  // --- Grote schermen op de lege plekken in het veld ---
  if (stadion) {
    const beeld = tex(doekje(1024, 512, g => { g.fillStyle = "#0b1626"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#1a5fae"; for (let i = 0; i < 9; i++) { g.globalAlpha = .25 + i * .05; g.beginPath(); g.moveTo(i * 130 - 200, 512); g.lineTo(i * 130, 0); g.lineTo(i * 130 + 50, 0); g.lineTo(i * 130 - 150, 512); g.fill(); } g.globalAlpha = 1; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.font = 'italic 800 210px "Barlow Condensed","Arial Narrow",sans-serif'; g.fillText("PUPVANH", 512, 210, 940); g.fillStyle = "#f2c21c"; g.font = 'italic 800 96px "Barlow Condensed","Arial Narrow",sans-serif'; g.fillText(BAAN.naam.toUpperCase(), 512, 390, 900); }));
    const vrij = (x, z) => Math.min(...L.map(q => Math.hypot(q.p.x - x, q.p.z - z))), gekozen = [];
    for (let i = 0; i < 4; i++) {                             // zoekt telkens de leegste plek
      let top = [0]; for (let x = doos.min.x; x <= doos.max.x; x += 18) for (let z = doos.min.z; z <= doos.max.z; z += 18) { const d = Math.min(vrij(x, z), ...gekozen.map(g => Math.hypot(g[1] - x, g[2] - z) * .45)); if (d > top[0]) top = [d, x, z]; }
      if (top[0] < 34) break; gekozen.push(top);
      const g = new THREE.Group(), b = Math.min(46, top[0] * .9), h = b / 2, vm = new THREE.MeshBasicMaterial({ map: beeld, toneMapped: false });
      const s = new THREE.Mesh(new THREE.BoxGeometry(b, h, 1.6), [staal, staal, staal, staal, vm, vm]); s.position.y = 9 + h / 2; s.castShadow = true; g.add(s);
      for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10, 1.4), staal); p.position.set(k * b * .36, 5, 0); g.add(p); }
      g.position.set(top[1], 0, top[2]); const n = L.reduce((a, q) => Math.hypot(q.p.x - top[1], q.p.z - top[2]) < Math.hypot(a.p.x - top[1], a.p.z - top[2]) ? q : a); g.lookAt(n.p.x - n.t.x * 130, 0, n.p.z - n.t.z * 130); scene.add(g);
    }
  }
  // --- Lichtmasten met gloed ---
  const gloed = new THREE.CanvasTexture(doekje(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.18, "rgba(225,240,255,.55)"); q.addColorStop(.5, "rgba(190,215,255,.13)"); q.addColorStop(1, "rgba(180,210,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }));
  const lamp = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, fog: false });
  if (stadion) for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.12], [0, 1.12]]) {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.8, 66, 10), staal); m.position.y = 33; g.add(m);
    const kop = new THREE.Group(); kop.position.y = 68; const plaat = new THREE.Mesh(new THREE.BoxGeometry(19, 10, 1), staal); kop.add(plaat);
    for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) { const l = new THREE.Mesh(new THREE.CircleGeometry(1.15, 14), lamp); l.position.set(-7.5 + a * 3, -3 + b * 3, .55); kop.add(l); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gloed, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .85 })); s.scale.set(62, 46, 1); s.position.z = 3; kop.add(s);
    g.position.set(mid.x + x * (bx + 22), 0, mid.z + z * (bz + 22)); g.add(kop); scene.add(g); g.updateMatrixWorld(); kop.lookAt(mid.x, 0, mid.z);
  }

  // --- De stad: het model, een donkere bodem en straatlampen langs de baan ---
  if (stad) {
    scene.fog.near = 120; scene.fog.far = 1000; scene.fog.color.set("#4a5266");
    const klaar = new Set();
    stad.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; const m = o.material; if (klaar.has(m)) return; klaar.add(m);
      m.envMapIntensity = .45; m.metalness = Math.min(m.metalness, .4); m.roughness = Math.max(m.roughness, .35); if (m.map) { m.map.anisotropy = 8; m.emissiveMap = m.map; m.emissive.set("#ffd9b0"); m.emissiveIntensity = .18; } else m.color.set("#5a5e64"); });
    scene.add(stad);
    const bodem = new THREE.Mesh(new THREE.CircleGeometry(1300, 40), new THREE.MeshStandardMaterial({ color: "#23272e", roughness: 1 })); bodem.rotation.x = -Math.PI / 2; bodem.position.set(mid.x, -6, mid.z); scene.add(bodem);
    const paal = new THREE.CylinderGeometry(.09, .14, 8.5, 8), arm = new THREE.BoxGeometry(3, .12, .16), kop = new THREE.BoxGeometry(1.1, .12, .36), warm = new THREE.MeshBasicMaterial({ color: "#ffe2b0", toneMapped: false });
    const plas = new THREE.MeshBasicMaterial({ map: gloed, color: "#ffb765", transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
    for (let i = 12, k = 1; i < einde - 8; i += 38, k = -k) {
      const q = L[i]; if (![-4, 0, 4].every(d => L[i + d].vast && !L[i + d].soort && L[i + d].hoogte < 1.5)) continue;
      const g = new THREE.Group(), zet = (geo, mat, x, y) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); g.add(m); return m; };
      zet(paal, staal, k * (H + .9), 4.2); zet(arm, staal, k * (H - .5), 8.4); zet(kop, warm, k * (H - 1.7), 8.3);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gloed, color: "#ffc987", blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); s.scale.setScalar(5); s.position.set(k * (H - 1.7), 8.1, 0); g.add(s);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(13, 17), plas); p.rotation.x = -Math.PI / 2; p.position.set(k * (H - 6.6), .05, 0); g.add(p);
      basis.makeBasis(q.r, q.n, q.t.clone().negate()); g.quaternion.setFromRotationMatrix(basis); g.position.copy(q.p); scene.add(g);
    }
  }

  // --- De neonstad: één stadsblok dat zich herhaalt, met lichtreclames en vliegend verkeer ---
  if (neon) {
    scene.fog = new THREE.Fog("#1c1630", 80, 660);
    const PX = 336.6, PZ = 447.6, blokken = [], klaar = new Map();         // afstand tussen twee blokken
    neon.traverse(o => { if (!o.isMesh) return; const oud = o.material; if (!klaar.has(oud)) {
      const m = new THREE.MeshLambertMaterial({ map: oud.map, color: oud.color, side: THREE.DoubleSide, transparent: oud.transparent, opacity: oud.opacity }); m.name = oud.name;
      if (oud.name === "Lightsa1") {                         // de ramen: elke toren krijgt zijn eigen lichtkleur
        m.map = null; m.color.set("#05060c"); m.emissiveMap = oud.map; m.emissive.set("#ffffff"); m.emissiveIntensity = 2.1;
        m.onBeforeCompile = q => {
          q.vertexShader = "varying vec3 vW;\n" + q.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.)).xyz;");
          q.fragmentShader = "varying vec3 vW;\n" + q.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            vec2 c = floor(vW.xz / 41.); float r = fract(sin(dot(c, vec2(12.9, 78.2))) * 43758.5);
            vec3 tint = r < .3 ? vec3(.45, 1.1, 1.25) : r < .5 ? vec3(1.3, .5, 1.) : r < .75 ? vec3(1.35, 1., .55) : vec3(1.);
            totalEmissiveRadiance *= tint * (1. + .5 * smoothstep(120., 0., vW.y));`);
        };
      }
      klaar.set(oud, m); }
    });
    const i0 = Math.floor((doos.min.x - 260) / PX + .5), i1 = Math.floor((doos.max.x + 260) / PX + .5), k0 = Math.floor((doos.min.z - 260) / PZ + .5), k1 = Math.floor((doos.max.z + 260) / PZ + .5);
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const c = neon.clone(true); c.traverse(o => { if (o.isMesh) { o.material = klaar.get(o.material) || o.material; } }); c.position.set(i * PX, 0, k * PZ); scene.add(c); blokken.push(c); }
    // Blokken die volledig in de mist liggen, worden niet getekend
    klok.push((t, dt, oog) => { for (const c of blokken) { const dx = Math.max(0, Math.abs(oog.x - c.position.x) - PX / 2), dz = Math.max(0, Math.abs(oog.z - c.position.z) - PZ / 2); c.visible = dx * dx + dz * dz < 640 * 640; } });
    // Straten diep beneden, met lichtjes
    const straat = tex(doekje(512, 512, g => { g.fillStyle = "#07080f"; g.fillRect(0, 0, 512, 512); for (const [x, y, b, h, kl] of [[240, 0, 5, 512, "#ff8a3c"], [262, 0, 5, 512, "#e9f2ff"], [0, 240, 512, 5, "#ff3c6e"], [0, 262, 512, 5, "#ffe2b0"]]) { g.fillStyle = kl; g.globalAlpha = .9; if (b > h) for (let q = 0; q < 512; q += 9) g.fillRect(q, y, 5, h); else for (let q = 0; q < 512; q += 9) g.fillRect(x, q, b, 5); } g.globalAlpha = 1; }), 40, 40);
    const bodem = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), new THREE.MeshBasicMaterial({ map: straat })); bodem.rotation.x = -Math.PI / 2; bodem.position.set(mid.x, -.6, mid.z); scene.add(bodem);
  }

  // --- De stad rond Neon Spa: effen kleuren, felle lijnen en een skyline met ramen ---
  if (spa) {
    scene.fog = new THREE.Fog("#1f1836", 130, 1050);
    const ramen = tex(doekje(512, 512, g => { g.fillStyle = "#04050a"; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 32; x++) for (let y = 0; y < 32; y++) { if (kans() < .52) continue; g.globalAlpha = .25 + kans() * .75; g.fillStyle = ["#ffd9a0", "#9fdcff", "#ff9ad0", "#ffe9c9"][Math.floor(kans() * 4)]; g.fillRect(x * 16 + 4, y * 16 + 4, 8, 9); } g.globalAlpha = 1; }));
    const klaar = new Map();
    spa.traverse(o => { if (!o.isMesh) return; const oud = o.material; if (!klaar.has(oud)) {
      const m = new THREE.MeshLambertMaterial({ color: oud.color, side: THREE.DoubleSide }), fel = oud.emissive.getHex() > 0;
      if (oud.name === "ramen") { m.color.set("#0a0c16"); m.emissive.set("#ffffff"); m.emissiveMap = ramen; m.emissiveIntensity = .75; }
      else if (fel) { m.color.set("#000000"); m.emissive.copy(oud.emissive); m.emissiveIntensity = 1.5; m.toneMapped = false; }
      else if (oud.color.r > .9) m.color.set("#262b3d");            // witte vlakken worden donker plein
      klaar.set(oud, m); }
      o.material = klaar.get(oud); });
    scene.add(spa);
    const bodem = new THREE.Mesh(new THREE.CircleGeometry(1700, 48), new THREE.MeshLambertMaterial({ color: "#0d0f1a" })); bodem.rotation.x = -Math.PI / 2; bodem.position.set(mid.x, -1, mid.z); scene.add(bodem);
    // Ranke pijlers met een lichtring
    const lint = [new THREE.MeshBasicMaterial({ color: "#19f0ff", toneMapped: false }), new THREE.MeshBasicMaterial({ color: "#ff2fa0", toneMapped: false })];
    for (let i = 20, n = 0; i < einde - 10; i += 44) { const q = L[i], h = q.p.y - 1.2; if (h < 4) continue; const m = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.5, h, 10), beton); m.position.set(q.p.x, h / 2 - .4, q.p.z); scene.add(m); const k = new THREE.Mesh(new THREE.TorusGeometry(1.25, .13, 6, 20), lint[n++ % 2]); k.rotation.x = Math.PI / 2; k.position.set(q.p.x, h * .72, q.p.z); scene.add(k); }
    // De naam van elke bocht boven de weg
    for (const [n, b] of BAAN.namen.entries()) {
      const q = L[route.waar(b.op)], kl = n % 2 ? "#ff2fa0" : "#19f0ff", c = doekje(1024, 192, (g, w, h) => { g.fillStyle = "rgba(6,8,18,.9)"; g.fillRect(0, 0, w, h); g.strokeStyle = kl; g.lineWidth = 9; g.shadowColor = kl; g.shadowBlur = 20; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = 'italic 800 132px "Barlow Condensed","Arial Narrow",sans-serif'; for (let i = 0; i < 2; i++) g.fillText(b.tekst, w / 2, h / 2 + 8, w - 90); });
      const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(17, 3.2), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, side: THREE.DoubleSide, toneMapped: false })); m.position.y = 9.2; g.add(m);
      for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.5, 11, .5), staal); p.position.set(k * (W + .9), 5.2, 0); g.add(p); }
      const balk = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 2.3, .4, .4), staal); balk.position.y = 10.9; g.add(balk);
      basis.makeBasis(q.t.clone().setY(0).normalize().cross(V3(0, 1, 0)), V3(0, 1, 0), q.t.clone().setY(0).normalize().negate()); g.quaternion.setFromRotationMatrix(basis); g.position.copy(q.p); scene.add(g);
    }
  }

  if (nacht) {
    // Lichtreclames naast de baan
    const woorden = ["PUPVANH", "VOLGAS", "NEON", "ARCADE", "NOODLES", "HOTEL 88", "KARAOKE", "24/7"], kleuren = ["#19f0ff", "#ff2fa0", "#ffd23c", "#7dff6a"];
    const bord = woorden.map((w, i) => { const kl = kleuren[i % 4], staand = i % 2 === 0, c = doekje(staand ? 160 : 768, staand ? 768 : 200, (g, b, h) => {
      g.fillStyle = "rgba(6,8,18,.86)"; g.fillRect(0, 0, b, h); g.strokeStyle = kl; g.lineWidth = 10; g.shadowColor = kl; g.shadowBlur = 22; g.strokeRect(14, 14, b - 28, h - 28); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowBlur = 30;
      if (staand) { const l = [...w], st = (h - 70) / l.length; g.font = `800 ${Math.min(104, st * .95)}px "Barlow Condensed","Arial Narrow",sans-serif`; l.forEach((x, k) => { for (let q = 0; q < 2; q++) g.fillText(x, b / 2, 35 + st * (k + .55)); }); }
      else { g.font = 'italic 800 128px "Barlow Condensed","Arial Narrow",sans-serif'; for (let q = 0; q < 2; q++) g.fillText(w, b / 2, h / 2 + 6, b - 70); } });
      return { m: new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, side: THREE.DoubleSide, toneMapped: false }), b: staand ? 6.5 : 25, h: staand ? 31 : 6.5 }; });
    const pt = V3();
    for (let i = 70, n = 0; i < einde - 60; i += spa ? 90 : 34) {
      const q = L[i], z = n % 2 ? 1 : -1, plekken = [[z, 17], [-z, 17], [z, 23], [-z, 23]]; if (q.n.y < .75) continue;
      const vrij = plekken.find(([k, a]) => { pt.set(q.p.x - q.t.z * k * (a + 4), q.p.y + 8, q.p.z + q.t.x * k * (a + 4)); return L.slice(0, einde).every((o, j) => (Math.abs(i - j) < 14) || pt.distanceTo(o.p) > 27); }); if (!vrij) continue;
      const w = bord[n++ % bord.length], m = new THREE.Mesh(new THREE.PlaneGeometry(w.b, w.h), w.m), [k, a] = vrij; m.position.set(q.p.x - q.t.z * k * a, q.p.y + (w.h > 20 ? 9 : 10), q.p.z + q.t.x * k * a); m.lookAt(m.position.x - q.t.x - q.t.z * -k * .5, m.position.y, m.position.z - q.t.z + q.t.x * -k * .5); scene.add(m); i += 40;
    }
    // Lichtringen rond de baan bij elke boost
    const ring = new THREE.TorusGeometry(H + 4.5, .28, 8, 48), rm = [new THREE.MeshBasicMaterial({ color: "#19f0ff", toneMapped: false }), new THREE.MeshBasicMaterial({ color: "#ff2fa0", toneMapped: false })];
    for (const b of route.boosts) for (let k = 0; k < 4; k++) { const q = L[b.tot + 4 + k * 9]; if (!q || !q.vast || q.n.y < .6) continue; const m = new THREE.Mesh(ring, rm[k % 2]); basis.makeBasis(q.r, q.n, q.t.clone().negate()); m.quaternion.setFromRotationMatrix(basis); m.position.copy(q.p).addScaledVector(q.n, 4); scene.add(m); }
    // Vliegend verkeer in vaste banen
    const N = 150, verkeer = new THREE.InstancedMesh(new THREE.BoxGeometry(4.5, 1.1, 1.8), new THREE.MeshBasicMaterial({ toneMapped: false }), N), vm = new THREE.Matrix4(), data = [], kl = new THREE.Color();
    for (let i = 0; i < N; i++) { const langsX = i % 2 === 0, baan = Math.floor(kans() * 6), heen = baan % 2 ? 1 : -1; data.push({ langsX, a: kans(), v: (.012 + kans() * .008) * heen, vast: (langsX ? mid.z : mid.x) + (baan - 2.5) * 150 + 30, y: spa ? doos.max.y + 34 + baan % 3 * 12 : doos.min.y - 22 - baan % 3 * 9 }); verkeer.setColorAt(i, kl.set(heen > 0 ? "#ff3a4a" : "#eaf6ff")); }
    verkeer.frustumCulled = false; scene.add(verkeer);
    klok.push(t => { for (let i = 0; i < N; i++) { const d = data[i], u = ((d.a + d.v * t) % 1 + 1) % 1 * 1700 - 850; d.langsX ? vm.makeTranslation(mid.x + u, d.y, d.vast) : vm.makeRotationY(Math.PI / 2).setPosition(d.vast, d.y, mid.z + u); verkeer.setMatrixAt(i, vm); } verkeer.instanceMatrix.needsUpdate = true; });
  }

  // --- Rook, stof en bandensporen ---
  const pluis = []; for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gloed, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pluis.push({ s, l: 0, v: V3() }); }
  let pi = 0;
  const rook = (p, v, kleur, groot = 1, gloeit = false) => { const q = pluis[pi++ % pluis.length]; q.l = 1; q.g = groot; q.s.position.copy(p); q.v.copy(v); q.s.material.color.set(kleur); q.s.material.blending = gloeit ? THREE.AdditiveBlending : THREE.NormalBlending; q.s.visible = true; q.gl = gloeit; };
  const MAX = 700, spoorPos = new Float32Array(MAX * 12), spoorG = new THREE.BufferGeometry(); spoorG.setAttribute("position", new THREE.BufferAttribute(spoorPos, 3));
  spoorG.setIndex([...Array(MAX).keys()].flatMap(i => [i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3]));
  const spoorM = new THREE.Mesh(spoorG, new THREE.MeshBasicMaterial({ color: "#0c0c0f", transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); spoorM.frustumCulled = false; scene.add(spoorM);
  let si = 0; const vorigSpoor = [null, null];
  const spoor = (w, a, b) => { const o = vorigSpoor[w]; if (o && a) { spoorPos.set([...o[0].toArray(), ...o[1].toArray(), ...a.toArray(), ...b.toArray()], (si++ % MAX) * 12); spoorG.attributes.position.needsUpdate = true; } vorigSpoor[w] = a ? [a, b] : null; };
  klok.push((t, dt) => { for (const q of pluis) if (q.l > 0) { q.l -= dt * (q.gl ? 2.6 : 1.3); q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(q.g * (q.gl ? .5 : 1 + (1 - q.l) * 3)); q.s.material.opacity = Math.max(0, q.l) * (q.gl ? 1 : .32); if (q.l <= 0) q.s.visible = false; } });

  const warm = aan => { for (const q of pluis) if (q.l <= 0) q.s.visible = aan; };
  return { scene, zon, warm, spiegel, rook, spoor, bij: (t, dt, oog) => klok.forEach(f => f(t, dt, oog)) };
}
