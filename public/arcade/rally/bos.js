// ============================================================
//  BOMEN: elke boom is een stam met kaartjes vol blaadjes
//  Dichtbij veel kaartjes, veraf een paar grote. Zo blijft een heel
//  bos licht genoeg voor een gsm.
// ============================================================

const BOOM = {
  dichtbij: 85,           // tot hoeveel meter je de fijne bomen ziet
  bosAfstand: 7.2,        // meter tussen de bomen in een bos (kleiner = dichter en zwaarder)
};
// Eigen reeks toevalsgetallen, zodat de rest van de map niet verandert
const reeksKans = z => () => (z = (z * 16807) % 2147483647) / 2147483647;

// Beeld met links een tros blaadjes (doorzichtig ernaast) en rechts schors
let _blad;
function bladBeeld() {
  if (_blad) return _blad; const r = reeksKans(4711), c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d", { willReadFrequently: true });
  const twijg = Array.from({ length: 26 }, () => { const a = r() * 6.283, d = Math.sqrt(r()) * 88; return [Math.cos(a) * d, Math.sin(a) * d]; });     // losse trosjes, zodat de rand rafelig wordt
  for (let i = 0; i < 380; i++) { const [cx, cy] = twijg[i % 26], h = r() * 6.283, e = Math.sqrt(r()) * 27, px = cx + Math.cos(h) * e, py = cy + Math.sin(h) * e, a = Math.atan2(py, px), l = 6 + r() * 7, t = i / 380; g.save(); g.translate(128 + px, 128 + py); g.rotate(a + (r() - .5) * 2.4); g.fillStyle = `hsl(${62 + r() * 26},${27 + r() * 15}%,${15 + t * 19 + r() * 11}%)`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .8, l, 0); g.quadraticCurveTo(0, l * .8, -l, 0); g.fill(); g.restore(); }
  g.fillStyle = "#54493c"; g.fillRect(272, 0, 240, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? "20,16,12" : "150,140,118"},${.08 + r() * .2})`; g.fillRect(272 + r() * 240, r() * 256, 1 + r() * 4, 10 + r() * 46); }
  const b = g.getImageData(0, 0, 512, 256), d = b.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 72; d[i + 1] = 88; d[i + 2] = 38; }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), 512, 256); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return _blad = t;
}
function bladMateriaal() {
  const map = bladBeeld(), m = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: .45, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .45 }), ao = aoMaat("voorwerpen") ? "1." : "0.";
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader
    .replace("#include <color_fragment>", `float ao_=vColor.a; diffuseColor.rgb*=vColor.rgb; { vec2 px=vMapUv*vec2(512.,256.); diffuseColor.a*=1.+.28*max(0.,.5*log2(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px))))); }`)       // veraf vullen de blaadjes wat meer
    .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal=normalize(vNormal);")                                              // bolle kroon in plaats van platte kaartjes
    .replace("#include <aomap_fragment>", `float a_=mix(1.,ao_,${ao}); reflectedLight.indirectDiffuse*=a_; reflectedLight.indirectSpecular*=a_*a_; reflectedLight.directDiffuse*=mix(1.,a_,.6); reflectedLight.directSpecular*=.3;`); doorschijn(s, { tint: [1.35, 1.2, .35], sterk: 1.5 * DOORSCHIJN.blad, eigen: .22, rond: .35, masker: "step(vMapUv.x,.5)*vColor.a" }); }; m.customProgramCacheKey = () => "blad" + ao + sssAan;
  m.schaduw = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .3, side: THREE.DoubleSide }); return m;
}

// Bouwt een boom. kroon: lijst van bollen [x, y, z, breedte, hoogte, aantal kaartjes, maat van een kaartje]
function maakBoom({ stam, kroon, zaad = 1 }, fijn = 1) {
  const r = reeksKans(zaad * 977 + 5), p = [], n = [], u = [], k = [], v = V3(), N = V3(), A = V3(), B = V3(), hoogst = Math.max(...kroon.map(q => q[1] + q[4])), laagst = Math.min(...kroon.map(q => q[1] - q[4]));
  const punt = (P, M, a, b, ao) => { p.push(P.x, P.y, P.z); n.push(M.x, M.y, M.z); u.push(a, b); k.push(1, 1, 1, ao); };
  if (stam) { const [dik, hoog] = stam, z = fijn < 1 ? 4 : 7; for (let i = 0; i < z; i++) { const q = [i, i + 1].map(j => [Math.cos(j / z * 6.283), Math.sin(j / z * 6.283), .56 + .4 * j / z]), h = (e, t) => [V3(e[0] * dik * (t ? .55 : 1.15), t * hoog, e[1] * dik * (t ? .55 : 1.15)), V3(e[0], 0, e[1]), e[2], t, .55 + .25 * (1 - t)]; for (const w of [h(q[0], 0), h(q[0], 1), h(q[1], 0), h(q[1], 0), h(q[0], 1), h(q[1], 1)]) punt(...w); } }
  for (const [x, y, z, b, h, aantal, maat] of kroon) { const m = Math.max(3, Math.round(aantal * fijn)), s = maat * (fijn < 1 ? Math.pow(1 / fijn, .42) : 1) * .5;
    for (let i = 0; i < m; i++) {
      const c = 1 - 2 * (i + .5) / m, a = i * 2.399963 + r(), q = Math.sqrt(1 - c * c), d = .6 + .46 * Math.sqrt(r()); N.set(Math.cos(a) * q, c, Math.sin(a) * q); v.set(x + N.x * b * d, y + N.y * h * d, z + N.z * b * d);
      A.set(r() - .5, r() - .5, r() - .5).cross(N).normalize(); B.crossVectors(N, A); const kantel = (r() - .5) * 2.6; B.applyAxisAngle(A, kantel);
      const hoek = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([e, f]) => { const P = v.clone().addScaledVector(A, e * s).addScaledVector(B, f * s), M = P.clone().sub(V3(x, y - h * .25, z)).divide(V3(b, h, b)).normalize(); M.y += .25; M.normalize(); const t = klem((P.y - laagst) / (hoogst - laagst), 0, 1); return [P, M, (e + 1) / 4 * .98 + .005, (f + 1) / 2, klem(.34 + .5 * t + .3 * (d - .6) / .46 * (.4 + .6 * t), .3, 1)]; });
      for (const w of [0, 1, 2, 2, 1, 3]) punt(...hoek[w]);
    } }
  const g = new THREE.BufferGeometry(); for (const [naam, l, m] of [["position", p, 3], ["normal", n, 3], ["uv", u, 2], ["color", k, 4]]) g.setAttribute(naam, new THREE.Float32BufferAttribute(l, m)); return g;
}
const SOORTEN = {          // h = hoogte en r = straal, voor de schaduw in de verte
  beuk:     { stam: [.42, 9],  kroon: [[0, 12, 0, 3.1, 4.9, 38, 2.9], [2, 9.4, 1.1, 2.1, 2.4, 14, 2.5], [-1.9, 10.4, -1.3, 2.1, 2.6, 14, 2.5]], h: 17, r: 4.4, zaad: 3 },
  eik:      { stam: [.45, 6],  kroon: [[0, 8, 0, 3.6, 3.1, 36, 2.8], [2.9, 6.5, 1.4, 2.3, 1.9, 14, 2.4], [-2.7, 7, -1.8, 2.4, 2, 14, 2.4]], h: 11.5, r: 5.2, zaad: 8 },
  populier: { stam: [.36, 10], kroon: [[0, 11, 0, 1.7, 8.6, 46, 2.7]], h: 20, r: 2.3, zaad: 5 },
  wilg:     { stam: [.55, 2.6], kroon: [[0, 4, 0, 1.8, 1.8, 26, 2]], h: 6, r: 2.2, zaad: 6 },
  spar:     { naald: true, h: 15, r: 3.3, zaad: 11 },
  spar2:    { naald: true, h: 11, r: 3.0, zaad: 23 },
  struik:   { kroon: [[0, 1, 0, 1.7, 1.3, 16, 1.9]], h: 2.4, r: 1.8, zaad: 7 },
};
// Zet bomen in vakken van 110 meter. Vakken buiten beeld slaat de grafische kaart over.
function zetBomen(scene, lijsten) {
  const matten = {}, VAK = 110, o = new THREE.Object3D(), kl = new THREE.Color();
  for (const [soort, lijst] of Object.entries(lijsten)) {
    if (!lijst.length) continue; const S = SOORTEN[soort], maak = S.naald ? maakSpar : maakBoom, mat = matten[!!S.naald] ||= S.naald ? naaldMateriaal() : bladMateriaal(), fijn = maak(S), grof = maak(S, .27), vakken = new Map();
    for (const p of lijst) { const s = Math.floor(p.x / VAK) + "," + Math.floor(p.z / VAK); vakken.has(s) ? vakken.get(s).push(p) : vakken.set(s, [p]); }
    for (const l of vakken.values()) {
      const mid = l.reduce((a, p) => a.add(V3(p.x, p.y, p.z)), V3()).divideScalar(l.length), lod = new THREE.LOD(); lod.position.copy(mid);
      for (const [g, ver] of [[fijn, 0], [grof, BOOM.dichtbij]]) { const m = new THREE.InstancedMesh(g, mat, l.length); l.forEach((p, i) => { o.position.set(p.x, p.y, p.z).sub(mid); o.rotation.set(0, p.d, 0); o.scale.set(p.s * (p.b || 1), p.s, p.s * (p.b || 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, kl.set(p.k)); }); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = mat.schaduw; lod.addLevel(m, ver); }
      scene.add(lod);
    }
  }
}
