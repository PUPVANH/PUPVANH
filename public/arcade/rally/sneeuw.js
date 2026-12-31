// ============================================================
//  SNEEUW: besneeuwde sparren, rotsblokken, sneeuwweg en ijs
// ============================================================

const SNEEUW = {
  opTakken: 1,            // hoeveel sneeuw op de takken ligt (0 = groen, 1 = zwaar besneeuwd)
  opAuto: .75,            // hoeveel sneeuw er tijdens het rijden op de auto plakt
  vlokken: matchMedia("(pointer: coarse)").matches ? 420 : 1200,
};
// Beeld met links een sparrentak van bovenaf gezien, en rechts schors
let _naald;
function naaldBeeld() {
  if (_naald) return _naald; const r = reeksKans(991), c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d", { willReadFrequently: true });
  const naalden = (x, y, a, l, laag) => { for (let i = 0; i < l * 1.5; i++) { const t = i / (l * 1.5), px = x + Math.cos(a) * l * t, py = y + Math.sin(a) * l * t; for (const k of [-1, 1]) { const h = a + k * (.75 + r() * .5), n = (5 + r() * 6) * (1 - t * .55); g.strokeStyle = laag ? `hsl(${128 + r() * 30},${20 + r() * 16}%,${13 + r() * 13}%)` : "#1d2a20"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(h) * n, py + Math.sin(h) * n); g.stroke(); } } };
  // Hoofdtak van onder naar boven, met zijtakken die korter worden naar de punt
  const takken = [[128, 250, -Math.PI / 2, 236]]; for (let i = 0; i < 17; i++) { const t = i / 17, l = (112 * Math.pow(1 - t, .75) + 12) * (.82 + r() * .3); for (const k of [-1, 1]) takken.push([128, 244 - t * 218, -Math.PI / 2 + k * (.98 - t * .35 + (r() - .5) * .2), l]); }
  for (const laag of [0, 1]) for (const [x, y, a, l] of takken) naalden(x, y, a, l, laag);
  // Sneeuw bovenop: zachte kussens langs elke tak
  for (const [x, y, a, l] of takken) for (let i = 0; i < l / 2.3 * SNEEUW.opTakken; i++) { const t = .05 + r() * .86, s = (3 + r() * 5.4) * (1.15 - t * .6), px = x + Math.cos(a) * l * t + (r() - .5) * 5, py = y + Math.sin(a) * l * t + (r() - .5) * 5, w = 205 + r() * 50 | 0; g.fillStyle = `rgba(${w - 12},${w - 3},${Math.min(255, w + 8)},.92)`; g.beginPath(); g.ellipse(px, py, s * 1.35, s, a, 0, 7); g.fill(); }
  g.fillStyle = "#4a4038"; g.fillRect(272, 0, 240, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? "18,14,12" : "150,140,130"},${.08 + r() * .2})`; g.fillRect(272 + r() * 240, r() * 256, 1 + r() * 4, 8 + r() * 30); }
  const b = g.getImageData(0, 0, 512, 256), d = b.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 120; d[i + 1] = 134; d[i + 2] = 138; }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), 512, 256); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return _naald = t;
}
// Spar: kransen van takken die licht doorhangen. Elke tak is een dakje van vier vlakken.
function maakSpar(S, fijn = 1) {
  const r = reeksKans(S.zaad * 977 + 5), p = [], n = [], u = [], k = [], H = S.h, grof = fijn < 1, L = grof ? 7 : 13, punt = (P, M, a, b, ao) => { p.push(P.x, P.y, P.z); n.push(M.x, M.y, M.z); u.push(a, b); k.push(1, 1, 1, ao); };
  { const z = grof ? 4 : 6, dik = .24; for (let i = 0; i < z; i++) { const q = [i, i + 1].map(j => [Math.cos(j / z * 6.283), Math.sin(j / z * 6.283), .56 + .4 * j / z]), h = (e, t) => [V3(e[0] * dik * (1 - t * .9), t * H * .9, e[1] * dik * (1 - t * .9)), V3(e[0], 0, e[1]), e[2], t, .4]; for (const w of [h(q[0], 0), h(q[0], 1), h(q[1], 0), h(q[1], 0), h(q[0], 1), h(q[1], 1)]) punt(...w); } }
  for (let l = 0; l < L; l++) { const t = l / (L - 1), y = H * (.10 + .87 * Math.pow(t, .92)), R = S.r * (Math.pow(1 - t, .82) + .07) * (.9 + r() * .22), m = grof ? (t < .7 ? 5 : 3) : (t < .35 ? 9 : t < .75 ? 7 : 5), a0 = r() * 6;
    for (let i = 0; i < m; i++) { const a = a0 + i / m * 6.283 + (r() - .5) * .5, len = R * (.85 + r() * .3), b = len * (grof ? .95 : .66), U = V3(Math.cos(a), 0, Math.sin(a)), Z = V3(-U.z, 0, U.x), val = .30 + .22 * (1 - t) + (r() - .5) * .16, yy = y + (r() - .5) * H * .035;
      const q = (s, z) => { const P = U.clone().multiplyScalar(s * len).addScaledVector(Z, z * b * (.35 + .65 * Math.sin(Math.min(1, s * 1.25) * 2.2))); P.y = yy - val * len * s * (1.25 - .45 * s) - Math.abs(z) * b * .42; const M = V3(U.x * .55 + Z.x * z * .5, .85, U.z * .55 + Z.z * z * .5).normalize(); return [P, M, .25 + z * .245, s * .985 + .007, klem(.30 + .75 * s * (.55 + .45 * t) + .15 * t, .25, 1)]; };
      for (const z of [-1, 1]) { const A = q(0, 0), B = q(1, 0), C = q(0, z), D = q(1, z); for (const w of z > 0 ? [A, B, C, C, B, D] : [A, C, B, C, D, B]) punt(...w); } } }
  { const top = V3(0, H * 1.02, 0); for (const a of [0, 1.57]) { const d = V3(Math.cos(a) * .10, 0, Math.sin(a) * .10), A = top.clone().sub(d).setY(H * .90), B = top.clone().add(d).setY(H * .90), C = top.clone().sub(d), D = top.clone().add(d), M = V3(0, 1, 0); for (const w of [[A, M, .1, .55, 1], [B, M, .4, .55, 1], [C, M, .1, .98, 1], [C, M, .1, .98, 1], [B, M, .4, .55, 1], [D, M, .4, .98, 1]]) punt(...w); } }
  const g = new THREE.BufferGeometry(); for (const [naam, l, m] of [["position", p, 3], ["normal", n, 3], ["uv", u, 2], ["color", k, 4]]) g.setAttribute(naam, new THREE.Float32BufferAttribute(l, m)); return g;
}
function naaldMateriaal() {
  const map = naaldBeeld(), m = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .8, envMapIntensity: .55 }), ao = aoMaat("voorwerpen") ? "1." : "0.";
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader
    .replace("#include <color_fragment>", `float ao_=vColor.a; { vec2 px=vMapUv*vec2(512.,256.); diffuseColor.a*=1.+.30*max(0.,.5*log2(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px))))); } float wit_=smoothstep(.30,.62,diffuseColor.b); if(!gl_FrontFacing&&vMapUv.x<.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.062,.055),.55); diffuseColor.rgb*=mix(vColor.rgb,vec3(1.),wit_);`)   // onderkant van de tak: donker, zonder sneeuw
    .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal=normalize(vNormal);")
    .replace("#include <aomap_fragment>", `float a_=mix(1.,ao_,${ao}); reflectedLight.indirectDiffuse*=a_; reflectedLight.indirectSpecular*=a_*a_; reflectedLight.directDiffuse*=mix(1.,a_,.55); reflectedLight.directSpecular*=.35;`);
    doorschijn(s, { tint: [1.1, 1.05, .95], sterk: 1.6 * DOORSCHIJN.blad, eigen: .16, rond: .45, masker: "step(vMapUv.x,.5)*vColor.a" }); };
  m.customProgramCacheKey = () => "naald" + ao + sssAan; m.schaduw = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .3, side: THREE.DoubleSide }); return m;
}
// Rotsblokken met een sneeuwmuts, en droge grassprieten die door de sneeuw steken
function zetRotsen(scene, rotsen, sprieten) {
  const VAK = 110, o = new THREE.Object3D(), kl = new THREE.Color(), r = reeksKans(55);
  const zet = (geo, mat, lijst, schaduw) => { const v = new Map(); for (const p of lijst) { const s = Math.floor(p.x / VAK) + "," + Math.floor(p.z / VAK); v.has(s) ? v.get(s).push(p) : v.set(s, [p]); }
    for (const l of v.values()) { const mid = l.reduce((a, p) => a.add(V3(p.x, p.y, p.z)), V3()).divideScalar(l.length), m = new THREE.InstancedMesh(geo, mat, l.length); m.position.copy(mid); l.forEach((p, i) => { o.position.set(p.x, p.y, p.z).sub(mid); o.rotation.set(0, p.d, 0); o.scale.set(p.s * (p.b || 1), p.s * (p.h || 1), p.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, kl.set(p.k || "#fff")); }); m.computeBoundingSphere(); m.castShadow = schaduw; m.receiveShadow = true; scene.add(m); } };
  const g = new THREE.IcosahedronGeometry(1, 3), a = g.attributes.position, R = maakRuis(19), v = V3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); const q = 1 + .30 * R.ruis(v.x * 1.7 + 5, v.z * 1.7 + v.y * 2.3) + .13 * R.ruis(v.x * 4.6 + v.y * 3, v.z * 4.6 - v.y * 2) - .10 * Math.abs(R.ruis(v.x * 3 + 9, v.y * 3 + v.z)); a.setXYZ(i, v.x * q, Math.max(-.4, v.y * q * .72), v.z * q); } g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: .9, envMapIntensity: .5 }); m.onBeforeCompile = s => { s.vertexShader = "varying vec3 vRw; varying vec3 vRn;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vRw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vRn=normal;"); s.uniforms.nRots = { value: oppervlak("rots") };
    s.fragmentShader = "varying vec3 vRw; varying vec3 vRn; uniform sampler2D nRots;\n" + s.fragmentShader.replace("#include <color_fragment>", `vec2 k_=abs(vRn.x)>abs(vRn.z)?vRw.zy:vRw.xy; vec3 t_=texture2D(nRots,k_/3.1).xyz*2.-1.; float sn_=smoothstep(.28,.50,vRn.y+t_.x*.16+.10*sin(vRw.x*3.+vRw.z*4.)); diffuseColor.rgb=mix(vec3(.13,.125,.13)*(.75+.5*vColor.r+t_.y*.5),vec3(.82,.86,.92),sn_);`)
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+(viewMatrix*vec4(t_.x,t_.y*.4,t_.x*.5,0.)).xyz*.9*(1.-sn_));"); }; m.customProgramCacheKey = () => "rots"; zet(g, m, rotsen, true);
  const p = [], n = []; for (let i = 0; i < 9; i++) { const h = r() * 6.28, x = (r() - .5) * .22, z = (r() - .5) * .22, l = .25 + r() * .35, dx = Math.cos(h), dz = Math.sin(h), w = .012; p.push(x - dz * w, 0, z + dx * w, x + dz * w, 0, z - dx * w, x + dx * l * .35, l, z + dz * l * .35); for (let q = 0; q < 3; q++) n.push(0, 1, 0); }
  const s = new THREE.BufferGeometry(); s.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); s.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); zet(s, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 }), sprieten, false);
}
// Aangereden sneeuw: twee sporen waar grind en modder doorkomt, met een sneeuwrug ertussen
function oppervlakSneeuwweg() {
  return maakOppervlak(1024, 3.4, (k, h, r, m) => {
    k.fillStyle = "#dbe3ec"; k.fillRect(0, 0, m, m); h.fillStyle = grijs(150); h.fillRect(0, 0, m, m); r.fillStyle = grijs(215); r.fillRect(0, 0, m, m);
    for (const x of [.27, .73]) { for (let i = 0; i < 46; i++) { const q = x + (kans() - .5) * .20, br = (.008 + kans() * .030) * m, y = kans() * m, l = m * (.15 + kans() * .5), a = .16 + kans() * .30; for (const dy of [0, -m]) { for (const [g, kl] of [[k, `rgba(${kans() < .5 ? "84,76,70" : "128,136,150"},${a})`], [h, `rgba(60,60,60,${a * 1.5})`], [r, `rgba(110,110,110,${a * 1.6})`]]) { g.fillStyle = kl; g.beginPath(); g.ellipse(q * m, y + dy + l / 2, br, l / 2, 0, 0, 7); g.fill(); } } } }
    // Bandenprofiel in de sporen
    for (const x of [.24, .30, .70, .76]) for (let y = 0; y < m; y += 13) { h.fillStyle = `rgba(0,0,0,${.12 + kans() * .22})`; h.fillRect((x - .022) * m, y, .044 * m, 5); }
    for (let i = 0; i < 5200; i++) { const x = kans(), sp = Math.max(0, 1 - Math.min(Math.abs(x - .27), Math.abs(x - .73)) / .10); if (kans() > sp * .8) continue; steen(k, h, r, m, x * m, kans() * m, 1 + kans() * 2.6, ["#6f655b", "#8d8378", "#574e46", "#a59b8f"][i % 4], 90 + kans() * 90 | 0, 215); }
    // Losse sneeuwbrokken naast en tussen de sporen
    for (let i = 0; i < 6500; i++) { const x = kans(), sp = Math.max(0, 1 - Math.min(Math.abs(x - .27), Math.abs(x - .73)) / .12); if (kans() < sp * .86) continue; const w = 214 + kans() * 41 | 0; steen(k, h, r, m, x * m, kans() * m, 1.6 + kans() ** 3 * 13, `rgba(${w - 14},${w - 5},${Math.min(255, w + 5)},.55)`, 150 + kans() * 95 | 0, 225); }
  });
}
function oppervlakIjs() {
  return maakOppervlak(1024, .9, (k, h, r, m) => {
    k.fillStyle = "#8fa6ba"; k.fillRect(0, 0, m, m); h.fillStyle = grijs(150); h.fillRect(0, 0, m, m); r.fillStyle = grijs(70); r.fillRect(0, 0, m, m);
    for (let i = 0; i < 240; i++) { const x = kans() * m, y = kans() * m, s = 30 + kans() * 130, g = k.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, `rgba(${kans() < .5 ? "70,96,122" : "190,206,220"},.20)`); g.addColorStop(1, "rgba(120,140,160,0)"); k.fillStyle = g; k.fillRect(x - s, y - s, 2 * s, 2 * s); }
    for (let i = 0; i < 26; i++) { let x = kans() * m, y = kans() * m, a = kans() * 6.28; k.strokeStyle = `rgba(232,240,247,${.25 + kans() * .5})`; k.lineWidth = .8 + kans() * 1.8; h.strokeStyle = grijs(95); h.lineWidth = 2; for (const g of [k, h]) g.beginPath(); k.moveTo(x, y); h.moveTo(x, y); for (let j = 0; j < 14; j++) { a += (kans() - .5) * .9; x += Math.cos(a) * 34; y += Math.sin(a) * 34; k.lineTo(x, y); h.lineTo(x, y); } k.stroke(); h.stroke(); }
    for (let i = 0; i < 2600; i++) { const x = kans(), rand = Math.abs(x - .5) * 2; if (kans() > rand * rand + .05) continue; steen(k, h, r, m, x * m, kans() * m, 3 + kans() ** 2 * 20, "rgba(232,238,245,.5)", 175, 225); }
  });
}
// Kleur en vorm van het sneeuwdek zelf. Wordt in de grond-shader geplakt.
const SNEEUWGROND = `
  vec3 sneeuwdek(vec3 w,float vlak_,float v1,float v2,float bos,float ver){
    vec3 s=mix(vec3(.68,.74,.83),vec3(.84,.865,.90),v1*.6+v2*.4); float steil=smoothstep(.80,.66,vlak_+(v2-.5)*.14); s=mix(s,mix(vec3(.10,.095,.10),vec3(.24,.225,.22),v2),steil*.92);
    float kaal=smoothstep(.80,.92,ns(w.xz*.05+31.)*.75+v2*.33); s=mix(s,mix(vec3(.30,.25,.17),vec3(.42,.37,.27),v2),kaal*.45);
    s=mix(s,mix(vec3(.42,.42,.42),vec3(.72,.76,.82),smoothstep(.35,.62,ns(w.xz*.55)*.6+v2*.4)),bos*.55); return s; }
`;
