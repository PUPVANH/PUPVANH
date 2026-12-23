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

function maakWereld(route, BAAN, stad) {
  const scene = new THREE.Scene(), klok = [];
  scene.fog = new THREE.Fog("#3a4a63", 200, 950);

  // --- Lucht: laatste avondlicht ---
  const luchtKleur = `vec3 lucht(vec3 d){ float h=max(d.y,0.); vec3 k=mix(vec3(.95,.46,.2),vec3(.42,.36,.42),smoothstep(0.,.13,h)); k=mix(k,vec3(.07,.17,.33),smoothstep(.08,.38,h)); k=mix(k,vec3(.015,.04,.11),smoothstep(.35,1.,h)); float w=max(0.,dot(normalize(d.xz+1e-4),normalize(vec2(-1.,.15)))); return mix(k*.62,k*1.15,w); }`;
  const koepel = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 d; ${luchtKleur} float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec3 n=normalize(d); vec3 k=lucht(n); vec2 g=floor(n.xz/(n.y+.3)*160.); k+=step(.9965,r(g))*smoothstep(.25,.7,n.y)*.55; gl_FragColor=vec4(pow(k,vec3(.4545)),1.); }` }));
  koepel.renderOrder = -1; scene.add(koepel);

  // Een eenvoudige kopie van de lucht met lampen, voor weerspiegelingen op de lak
  const spiegel = new THREE.Scene();
  spiegel.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `varying vec3 d; ${luchtKleur} void main(){ vec3 n=normalize(d); vec3 k=n.y<0.?vec3(.03,.045,.04):lucht(n)*1.1; gl_FragColor=vec4(k,1.); }` })));
  for (let i = 0; i < 8; i++) { const h = i / 8 * 6.283 + .3, m = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 14.5, 15), side: THREE.DoubleSide })); m.position.set(Math.cos(h) * 30, 17, Math.sin(h) * 30); m.lookAt(0, 0, 0); spiegel.add(m); }

  // --- Licht ---
  scene.add(new THREE.HemisphereLight("#a9c2e8", "#66756f", 1.25));
  const zon = new THREE.DirectionalLight("#fff4e2", 2.6); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048);
  Object.assign(zon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 }); zon.shadow.bias = -.0004; zon.shadow.normalBias = .05; scene.add(zon, zon.target);

  const stadion = !stad, einde = route.rondeLengte || route.punten.length;
  // --- Grasveld ---
  const doos = new THREE.Box3(); route.punten.forEach(q => doos.expandByPoint(q.p));
  const mid = doos.getCenter(V3()), bx = (doos.max.x - doos.min.x) / 2 + 42, bz = (doos.max.z - doos.min.z) / 2 + 42; mid.y = 0; koepel.position.copy(mid);
  const gras = tex(doekje(512, 512, (g) => {
    g.fillStyle = "#3e6e2f"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#4b7f38"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 16000; i++) { g.fillStyle = ["#2f5a25", "#5c9145", "#467935"][i % 3]; g.globalAlpha = .4; g.fillRect(kans() * 512, kans() * 512, 1.5, 4); }
  }), 48, 48);
  const veld = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: gras, roughness: 1, envMapIntensity: .3 })); veld.rotation.x = -Math.PI / 2; veld.position.copy(mid); veld.receiveShadow = true; if (stadion) scene.add(veld);

  // --- De weg ---
  const H = route.half;
  const asfalt = tex(doekje(1024, 1024, (g, b, h) => {
    g.fillStyle = "#50535a"; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 42000; i++) { const v = 55 + kans() * 70; g.fillStyle = `rgba(${v},${v},${v + 5},.55)`; const m = 1 + kans() * 2; g.fillRect(kans() * b, kans() * h, m, m); }
    for (const x of [.33, .42, .58, .67]) { const q = g.createLinearGradient((x - .035) * b, 0, (x + .035) * b, 0); q.addColorStop(0, "rgba(15,15,18,0)"); q.addColorStop(.5, "rgba(15,15,18,.4)"); q.addColorStop(1, "rgba(15,15,18,0)"); g.fillStyle = q; g.fillRect((x - .035) * b, 0, .07 * b, h); }
    g.strokeStyle = "rgba(20,20,24,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 2); g.lineTo(b, 2); g.stroke();
    g.fillStyle = "#e9ebee"; g.fillRect(.055 * b, 0, 9, h); g.fillRect(.945 * b - 9, 0, 9, h);
    g.globalAlpha = .75; for (let i = 0; i < 2; i++) g.fillRect(b / 2 - 5, i * h / 2 + 60, 10, h / 4);
    g.globalAlpha = 1; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#eceff2" : "#d2382b"; g.fillRect(0, i * h / 8, .032 * b, h / 8); g.fillRect(.968 * b, i * h / 8, .032 * b, h / 8); }
  }));
  scene.add(trek(route, Array.from({ length: 13 }, (_, i) => [-H + 2 * H * i / 12, 0, i / 12]), new THREE.MeshStandardMaterial({ map: asfalt, roughness: .62, metalness: .05, envMapIntensity: .6, emissive: "#ffffff", emissiveMap: asfalt, emissiveIntensity: .09 }), { uvLengte: 16 }));
  const beton = new THREE.MeshStandardMaterial({ color: "#7f8894", roughness: .8, side: THREE.DoubleSide, envMapIntensity: .5 });
  const bak = trek(route, [[H, 0], [H + .5, 0], [H + .5, -.9], [-H - .5, -.9], [-H - .5, 0], [-H, 0]], beton); bak.castShadow = true; scene.add(bak);
  const reling = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .45, metalness: .35, map: tex(doekje(512, 64, g => { g.fillStyle = "#e4e8ec"; g.fillRect(0, 0, 512, 64); g.fillStyle = "#1a5fae"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 128, 64); g.lineTo(i * 128 + 40, 0); g.lineTo(i * 128 + 88, 0); g.lineTo(i * 128 + 48, 64); g.fill(); } })) });
  reling.map.rotation = Math.PI / 2;
  for (const k of [-1, 1]) {
    const r = trek(route, [[k * H, .02], [k * (H + .1), .85], [k * (H + .4), .85], [k * (H + .5), 0]], reling, { uvLengte: 8 }); r.castShadow = true; scene.add(r);
    scene.add(trek(route, [[k * (H + .1), .87], [k * (H + .4), .87]], new THREE.MeshBasicMaterial({ color: k < 0 ? "#7fdcff" : "#ffd98a", side: THREE.DoubleSide, toneMapped: false })));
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
  if (stadion) for (let i = 10; i < L.length; i += 16) { const q = L[i]; if (!q.vast || q.soort === "looping" || q.p.y < 3 || q.n.y < .5) continue; if (L.some((o, j) => Math.abs(i - j) > 40 && o.p.y < q.p.y - 2 && Math.hypot(o.p.x - q.p.x, o.p.z - q.p.z) < H + 3)) continue; pijlers.push(q); }
  for (const q of pijlers) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1, q.p.y - .5, 12), beton); m.position.set(q.p.x, (q.p.y - .8) / 2, q.p.z); m.castShadow = true; scene.add(m); }

  // Poorten
  const staal = new THREE.MeshStandardMaterial({ color: "#2a3340", metalness: .6, roughness: .35 }), basis = new THREE.Matrix4();
  const poort = (i, woord, kleur) => {
    const q = L[i], g = new THREE.Group(), c = doekje(1024, 128, x => { x.fillStyle = kleur; x.fillRect(0, 0, 1024, 128); x.fillStyle = "#fff"; x.font = 'italic 800 96px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(woord, 512, 70); });
    for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.7, 7, .7), staal); p.position.set(k * (H + 1), 3.2, 0); p.castShadow = true; g.add(p); }
    const balk = new THREE.Mesh(new THREE.BoxGeometry(2 * H + 2.8, 1.9, .8), [staal, staal, staal, staal, ...[0, 1].map(() => new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false }))]); balk.position.y = 7; balk.castShadow = true; g.add(balk);
    basis.makeBasis(q.r, q.n, q.t.clone().negate()); g.quaternion.setFromRotationMatrix(basis); g.position.copy(q.p); scene.add(g);
    const blok = tex(doekje(64, 64, x => { x.fillStyle = "#f4f4f4"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#17181b"; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32); }), 7, 1);
    if (woord !== "CHECKPOINT") scene.add(trek(route, [[-H, 0, 0], [H, 0, 1]], new THREE.MeshStandardMaterial({ map: blok, roughness: .6 }), { van: i - 1, tot: i + 1, uvLengte: 2, los: .02 }));
  };
  poort(route.start + 5, stadion ? "START" : "START / FINISH", stadion ? "#1f7a4d" : "#d2382b"); route.poorten.forEach(i => { if (i < einde) poort(i, "CHECKPOINT", "#1a5fae"); }); if (stadion) poort(route.finish, "FINISH", "#d2382b");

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
      const q = L[i]; if (![-4, 0, 4].every(d => L[i + d].vast && L[i + d].soort !== "schans")) continue;
      const g = new THREE.Group(), zet = (geo, mat, x, y) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); g.add(m); return m; };
      zet(paal, staal, k * (H + .9), 4.2); zet(arm, staal, k * (H - .5), 8.4); zet(kop, warm, k * (H - 1.7), 8.3);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gloed, color: "#ffc987", blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); s.scale.setScalar(5); s.position.set(k * (H - 1.7), 8.1, 0); g.add(s);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(13, 17), plas); p.rotation.x = -Math.PI / 2; p.position.set(k * (H - 6.6), .05, 0); g.add(p);
      basis.makeBasis(q.r, q.n, q.t.clone().negate()); g.quaternion.setFromRotationMatrix(basis); g.position.copy(q.p); scene.add(g);
    }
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

  return { scene, zon, spiegel, rook, spoor, bij: (t, dt) => klok.forEach(f => f(t, dt)) };
}
