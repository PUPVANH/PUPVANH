// ============================================================
//  DE RALLYWAGEN: vorm uit clio/vorm.json, livery uit clio/l_*.webp
//  l_ = vlakke lakkleuren per kant · m_ = masker (rood: ruit of
//  lamp, groen: zwart kunststof, blauw: naad of ledstrip).
// ============================================================

const AUTOS = { clio: { naam: "Clio PTR", naamEN: "Clio PTR", vlam: [.4, .25, -2] } }, KLEUREN = { zilver: "#8f959d" };
const spg_ = () => new THREE.MeshStandardMaterial({ color: "#1b2530", metalness: .8, roughness: .08 });
// Enkel de driehoeken die nodig zijn, zodat glas en lampen weinig rekenwerk vragen
const deel = (g, mag) => { const i = g.index.array, p = g.attributes.rust, d = g.clone(), n = []; for (let k = 0; k < i.length; k += 3) if (mag(p.getY(i[k]), p.getZ(i[k]))) n.push(i[k], i[k + 1], i[k + 2]); d.setIndex(n); return d; };
const STAND = { r: .314, voor: 1.33, achter: -1.318, xv: .765, xa: .80 };      // echte plaats van de wielen, opgemeten uit de foto's
const WIEL = { r: .305, z: 1.29, x: .79 };
let _clio;
function laadClio() {
  return _clio ||= (async () => {
    const map = window.MAP || "", vorm = await (await fetch(map + "clio/vorm.json")).json(), lader = new THREE.TextureLoader(), t = {};
    await Promise.all(["l_links", "l_rechts", "l_voor", "l_achter", "l_boven", "m_zij", "m_voor", "m_achter", "m_boven"].map(async n => { const x = await lader.loadAsync(map + "clio/" + n + ".webp"); x.flipY = false; x.colorSpace = n[0] === "l" ? THREE.SRGBColorSpace : THREE.NoColorSpace; x.anisotropy = 8; t[n] = x; }));
    // De getallen staan compact in het bestand; hier maken we er weer gewone lijsten van
    for (const [k, Soort] of Object.entries({ p: Int16Array, r: Int16Array, z: Int16Array, kl: Int16Array, kr: Int16Array, dl: Int16Array, dr: Int16Array, n: Int8Array, m: Int8Array, o: Uint8Array, i: Uint16Array })) vorm[k] = new Soort(Uint8Array.from(atob(vorm[k]), c => c.charCodeAt(0)).buffer);
    // Het bestand bevat de linkerhelft; de rechterhelft is het spiegelbeeld
    const n0 = vorm.p.length / 3, p = new Float32Array(n0 * 6), n = new Float32Array(n0 * 6), idx = [];
    for (let i = 0; i < n0 * 3; i++) { const k = i % 3 ? 1 : -1; p[i] = vorm.p[i] / 8000; p[i + n0 * 3] = k * p[i]; n[i] = vorm.n[i] / 127; n[i + n0 * 3] = k * n[i]; }
    for (let i = 0; i < vorm.i.length; i += 3) { const [a, b, c] = [vorm.i[i], vorm.i[i + 1], vorm.i[i + 2]]; idx.push(a, b, c, a + n0, c + n0, b + n0); }
    const rust = new Float32Array(n0 * 6), rn = new Float32Array(n0 * 6);      // basisvorm: daarop liggen livery en masker vast
    for (let i = 0; i < n0 * 3; i++) { const k = i % 3 ? 1 : -1; rust[i] = vorm.r[i] / 8000; rust[i + n0 * 3] = k * rust[i]; rn[i] = vorm.m[i] / 127; rn[i + n0 * 3] = k * rn[i]; }
    const g = new THREE.BufferGeometry(); const kaart = (a, b) => new THREE.BufferAttribute(new Float32Array([...a, ...b].map(v => v / 8000)), 2);
    g.setAttribute("kZij", kaart(vorm.z, vorm.z)); g.setAttribute("kKop", kaart(vorm.kl, vorm.kr)); g.setAttribute("kDak", kaart(vorm.dl, vorm.dr));   // plaats in elke livery-foto
    g.setAttribute("rust", new THREE.BufferAttribute(rust, 3)); g.setAttribute("rustn", new THREE.BufferAttribute(rn, 3)); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(n, 3)); g.setAttribute("ao", new THREE.BufferAttribute(new Float32Array([...vorm.o, ...vorm.o].map(v => v / 255)), 1)); g.setIndex(idx);
    const delen = {}; for (const k in vorm.delen) { const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(vorm.delen[k].p.map(v => v / 4000), 3)); e.setIndex(vorm.delen[k].i); delen[k] = e.toNonIndexed(); delen[k].computeVertexNormals(); }
    return { t, g, delen };
  })();
}
async function maakAuto(soort, spook) {
  const { t, g, delen } = await laadClio(), hemel = { value: (await laadHdri()).foto }, inSneeuw = { value: THEMA.sneeuw ? 1 : 0 }, opAuto = { value: 0 }, groep = new THREE.Group(), wielen = [];
  if (spook) { groep.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#8fd8ff", emissive: "#2f86c0", emissiveIntensity: .5, transparent: true, opacity: .3, depthWrite: false }))); return { soort, groep, wielen, vlammen: [], verf() {}, rem() {}, bij() {}, thema() {} }; }
  const zet = (geo, mat, x, y, z, ouder = groep) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; ouder.add(m); return m; };
  const zwart = new THREE.MeshStandardMaterial({ color: "#121417", roughness: .45 }), rood = new THREE.MeshStandardMaterial({ color: "#e0190f", roughness: .3 }), diep = new THREE.MeshBasicMaterial({ color: "#050607" });
  // Eén stuk shader voor lak, lampen en glas: kiest per plek de juiste kant van de livery en van het masker
  const rem = { value: 1 }, beelden = { rem, tL: { value: t.l_links }, tR: { value: t.l_rechts }, tV: { value: t.l_voor }, tA: { value: t.l_achter }, tB: { value: t.l_boven }, mZ: { value: t.m_zij }, mV: { value: t.m_voor }, mA: { value: t.m_achter }, mB: { value: t.m_boven } };
  const KIES = `varying vec2 vZ; varying vec2 vK; varying vec2 vB; varying vec3 vP; varying vec3 vN; varying float vAo; uniform float rem; uniform sampler2D tL, tR, tV, tA, tB, mZ, mV, mA, mB; vec3 livery, msk, naamK; float gVoor, gKont, gNaad, gZwart, dekking = 1.;
    void kies() {
      vec3 n = normalize(vN); float ax = abs(vP.x), zg = .003;
      vec2 uz = vec2((767.5 - vZ.x * 357.) / 1475., (536. - vZ.y * 357.) / 536.), uv_ = vec2((vK.x + .95) / 1.9, (1.2 - vK.y) / 1.05), ua = vec2((.95 - vK.x) / 1.9, (1.4 - vK.y) / 1.3), ub = vec2((vB.x + .95) / 1.9, (2.12 - vB.y) / 3.82); float kx = abs(vK.x), bx = abs(vB.x);
      vec3 zl = texture2D(tL, uz).rgb, zr = texture2D(tR, uz).rgb, vv = texture2D(tV, uv_).rgb, aa = texture2D(tA, ua).rgb, bb = texture2D(tB, ub).rgb, qz = texture2D(mZ, uz).rgb, qv = texture2D(mV, uv_).rgb, qa = texture2D(mA, ua).rgb, qb = texture2D(mB, ub).rgb;
      float rand = .757 + .113 * pow(min(kx, .87) / .8, 3.2);
      gVoor = step(1.2, vP.z) * (1. - smoothstep(rand - zg, rand + zg, vK.y)) * (1. - smoothstep(.850, .856, kx)) * step(ax, .89);
      gKont = step(vP.z, -1.3) * (1. - smoothstep(.925, .931, kx)) * step(ax, .90) * (1. - step(1.2, vP.y) * step(-1.555 + .05 * ax * ax, vP.z));
      float breed = vB.y > 1.02 ? .80 : mix(.605, .765, smoothstep(.34, 1., vB.y)); breed = mix(breed, .575, 1. - smoothstep(-1.4, -.9, vB.y));
            naamK = vP.x > 0. ? zl : zr;
      float bov = step(vP.z > 1.05 ? (ax < .80 ? -.5 : .3) : .34, n.y) * step(ax, vP.z > 1.02 ? .87 : mix(.64, .80, smoothstep(.34, 1., vP.z))) * (1. - smoothstep(breed - zg, breed + zg, bx)) * step(.68, vP.y), k = max(gVoor, gKont);
      livery = mix(mix(vP.x > 0. ? zl : zr, bb, bov), vP.z > 0. ? vv : aa, k); msk = mix(mix(qz, qb, bov), vP.z > 0. ? qv : qa, k);
      gNaad = 0.;      // de naden zitten al in de wrap zelf
      float fw = max(fwidth(msk.g), .02); gZwart = smoothstep(.5 - fw, .5 + fw, msk.g);
    }\n`;
  const verdiep = naar => s => {
    Object.assign(s.uniforms, beelden);
    s.vertexShader = "attribute float ao; attribute vec3 rust; attribute vec3 rustn; attribute vec2 kZij; attribute vec2 kKop; attribute vec2 kDak; varying vec2 vZ; varying vec2 vK; varying vec2 vB; varying vec3 vP; varying vec3 vN; varying float vAo;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n vZ = kZij; vK = kKop; vB = kDak; vP = rust; vN = rustn; vAo = ao; transformed -= normal * ${naar.toFixed(4)};`);
    s.fragmentShader = KIES + s.fragmentShader;
  };
  // Lak met naden, zwarte kunststof en schaduw in de holtes
  const lak = new THREE.MeshPhysicalMaterial({ roughness: .42, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8, side: THREE.DoubleSide, alphaToCoverage: true });
  // Glans: de blanke lak spiegelt onze eigen lucht haarscherp, met een donkere bomenrij aan de horizon
  const GLANS = `uniform sampler2D hemel; uniform float inSneeuw, opAuto; float h3_(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); } float n3_(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3_(i),h3_(i+vec3(1,0,0)),f.x),mix(h3_(i+vec3(0,1,0)),h3_(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3_(i+vec3(0,0,1)),h3_(i+vec3(1,0,1)),f.x),mix(h3_(i+vec3(0,1,1)),h3_(i+1.),f.x),f.y),f.z); }
    float hg(float x){ return fract(sin(x*127.1)*43758.5); } float hn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(hg(i),hg(i+1.),f); }
    vec3 glans(vec3 r){ float h=asin(clamp(r.y,-1.,1.))*57.29578, az=atan(r.z,r.x); vec3 k=pow(textureLod(hemel,vec2(az/6.2831853+.5,(max(h,0.)+8.)/98.),0.).rgb,vec3(2.2))*1.55; float rand=5.+5.*hn(az*4.)+3.*hn(az*17.); vec3 bomen=vec3(.030,.040,.014)*(1.+2.*pow(max(dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(-.55,0.,.5))),0.),3.)), grond=mix(vec3(.10,.115,.045),vec3(.15,.14,.13),smoothstep(-6.,-26.,h)); grond=mix(grond,vec3(.44,.50,.60),inSneeuw);
      k=mix(k,bomen,smoothstep(rand+1.2,rand-1.2,h)); return mix(k,grond,smoothstep(1.,-2.5,h)); }\n`;
  lak.onBeforeCompile = s => { verdiep(0)(s); s.uniforms.hemel = hemel; s.uniforms.inSneeuw = inSneeuw; s.uniforms.opAuto = opAuto; s.fragmentShader = GLANS + s.fragmentShader;
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `kies(); float rw = max(fwidth(msk.r), .01); dekking = 1. - smoothstep(.5 - rw * .6, .5 + rw * .6, msk.r); if (dekking < .02) discard;
      if ((vN.y < -.75 && vP.y < .27) || (length(vec2(abs(vP.z) - ${WIEL.z}, vP.y - ${WIEL.r})) < .347 && abs(vP.x) > .4)) { livery = vec3(.006); gZwart = 1.; }
      diffuseColor.rgb = mix(livery, vec3(.012), gZwart) * mix(1., vAo, .35); if (!gl_FrontFacing) diffuseColor.rgb = vec3(.012);
      // Opgespatte sneeuw: achterkant, dorpels en achter de wielen, met een laagje op de vlakke stukken
      float sn_ = 0.; if (inSneeuw > .5 && gl_FrontFacing) { float r_ = n3_(vP * 7.) * .5 + n3_(vP * 19.) * .3 + n3_(vP * 55.) * .2, laag_ = 1. - smoothstep(.12, .74, vP.y), wiel_ = smoothstep(.75, .30, min(length(vec2(vP.z - .75, vP.y - .3)), length(vec2(vP.z + 1.75, vP.y - .3))));
        float m_ = laag_ * (.35 + .75 * smoothstep(-.2, -.9, vN.z)) + wiel_ * .45 * step(.5, abs(vP.x)) + .16 * smoothstep(.75, .98, vN.y); sn_ = smoothstep(.02, .20, m_ * opAuto * .80 - r_ * 1.0 + .19); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .85, .92), sn_ * .90); }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(mix(roughnessFactor, .5, gZwart), .9, sn_);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float h = -gNaad * .0035; vec3 px_ = dFdx(-vViewPosition), py_ = dFdy(-vViewPosition), r1 = cross(py_, normal), r2 = cross(normal, px_); float dt = dot(px_, r1); vec3 gr = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(dt) * normal - clamp(gr, -abs(dt), abs(dt))); }`)
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n material.clearcoat *= (1. - .8 * gZwart) * (1. - .92 * sn_) * step(0., faceDirection);")
      .replace("#include <opaque_fragment>", "gl_FragColor = vec4(outgoingLight, dekking);")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= vAo; reflectedLight.indirectSpecular *= vAo * vAo; { vec3 nw_ = inverseTransformDirection(normalize(vNormal) * faceDirection, viewMatrix), kv_ = inverseTransformDirection(normalize(vViewPosition), viewMatrix); float f_ = .045 + .955 * pow(1. - saturate(dot(nw_, kv_)), 5.); clearcoatSpecularIndirect = mix(clearcoatSpecularIndirect, glans(reflect(-kv_, nw_)) * f_, .85) * vAo * vAo; }");
  };
  // Binnenkant van de lampen: donkere behuizing met ledstrips, 4 cm achter het glas
  const lampM = new THREE.MeshStandardMaterial({ roughness: .4, metalness: .1, envMapIntensity: .5 });
  lampM.onBeforeCompile = s => { verdiep(.022)(s);
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `kies(); if (msk.r < .2 || vP.y > 1.02) discard; diffuseColor.rgb = livery * .55;`)
      .replace("#include <emissivemap_fragment>", `float licht = max(livery.r, max(livery.g, livery.b)); totalEmissiveRadiance += vP.z > 0. ? livery * (.35 + 3.2 * smoothstep(.55, .95, licht)) : livery * vec3(1., .8, .7) * (.30 + rem * .42 * smoothstep(.12, .7, livery.r));`);
  };
  // Glas: getinte ruiten met de namen erop, helder glas over de koplampen, rood over de achterlichten
  const glasM = new THREE.MeshPhysicalMaterial({ transparent: true, roughness: .03, metalness: 0, envMapIntensity: 1.15, depthWrite: false });
  glasM.onBeforeCompile = s => { verdiep(.004)(s);
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `kies(); if (msk.r < .47) discard; bool lamp = vP.y < .99; float naam = abs(vP.x) > .5 && !lamp && vP.z < -.4 && vP.z > -1.05 ? smoothstep(.02, .12, max(naamK.r, naamK.g)) : 0.;
      diffuseColor = lamp ? (vP.z > 0. ? vec4(.02, .02, .02, .10) : vec4(.06, .002, .002, .16)) : vec4(mix(vec3(.006, .009, .011), naamK, naam), mix(.56, 1., naam));`)
      .replace("#include <opaque_fragment>", "diffuseColor.a = clamp(diffuseColor.a + dot(totalSpecular, vec3(.33)), 0., 1.);\n#include <opaque_fragment>");
  };
  zet(g, lak, 0, 0, 0); zet(deel(g, (y, z) => y > .55 && y < 1.02 && (z > 1.3 || z < -1.35)), lampM, 0, 0, 0).castShadow = false; const ruiten = zet(deel(g, (y, z) => y > .9 || (y > .55 && (z > 1.3 || z < -1.35))), glasM, 0, 0, 0); ruiten.castShadow = false; ruiten.renderOrder = 3;
  // Grille, emblemen, lamellen, wissers, vinnen
  const chroom = new THREE.MeshStandardMaterial({ color: "#a9aeb4", metalness: .95, roughness: .24 }), mat = new THREE.MeshStandardMaterial({ color: "#0c0d0f", roughness: .75 });
  zet(delen.chroom, chroom, 0, 0, 0); zet(delen.zwart, zwart, 0, 0, 0); zet(delen.grijs, new THREE.MeshStandardMaterial({ color: "#4b4f55", metalness: .7, roughness: .4, side: THREE.DoubleSide }), 0, 0, 0); zet(delen.mat, mat, 0, 0, 0);
  for (const d of ["chroom", "zwart", "mat"]) delen[d].boundingSphere || delen[d].computeBoundingSphere();
  chroom.side = mat.side = zwart.side = THREE.DoubleSide;
  // Interieur: kooi, kuipstoelen, stuur, dashboard, piloot en copiloot
  const binnen0 = groep.children.length;
  const stof = new THREE.MeshStandardMaterial({ color: "#15171b", roughness: .95 }), buisM = new THREE.MeshStandardMaterial({ color: "#c9ced4", roughness: .4 }), pak = new THREE.MeshStandardMaterial({ color: "#1d3a8a", roughness: .9 }), helm = new THREE.MeshPhysicalMaterial({ color: "#0b0c0e", roughness: .4, clearcoat: .6 }), wit = new THREE.MeshStandardMaterial({ color: "#e8eaee", roughness: .9 });
  const buis = (a, b, r = .019, m = buisM) => { const p = V3(...a), q = V3(...b), l = p.distanceTo(q), c = zet(new THREE.CylinderGeometry(r, r, l, 8), m, 0, 0, 0); c.position.copy(p).add(q).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), q.sub(p).normalize()); c.castShadow = false; };
  for (const k of [1, -1]) { buis([k * .60, .35, -.42], [k * .50, 1.33, -.42]); buis([k * .50, 1.33, -.42], [k * .50, 1.32, .22]); buis([k * .50, 1.32, .22], [k * .66, .92, .88]); buis([k * .50, 1.31, -.44], [k * .52, .72, -1.35]); buis([k * .58, .5, -.42], [-k * .50, 1.30, -.42], .016); buis([k * .64, .62, -.36], [k * .70, .58, .62], .016); }
  buis([-.5, 1.33, -.42], [.5, 1.33, -.42]); buis([-.5, 1.32, .22], [.5, 1.32, .22]); buis([.5, 1.3, -.46], [-.5, .75, -1.32], .016); buis([-.5, 1.3, -.46], [.5, .75, -1.32], .016);
  const dash = zet(new THREE.CapsuleGeometry(.13, 1.12, 6, 14).rotateZ(Math.PI / 2), stof, 0, .84, .74); dash.scale.z = 1.7; dash.castShadow = false;
  const bol = (m, x, y, z, a, b, c) => { const s = zet(new THREE.SphereGeometry(1, 18, 14), m, x, y, z); s.scale.set(a, b, c); s.castShadow = false; return s; };
  for (const x of [.35, -.35]) {
    const rug = zet(new THREE.CapsuleGeometry(.19, .52, 6, 14), stof, x, .82, -.34); rug.scale.set(1.12, 1, .42); rug.rotation.x = -.16; for (const k of [1, -1]) bol(stof, x + k * .17, 1.13, -.28, .05, .13, .11);
    bol(stof, x, .52, -.05, .24, .12, .30); bol(pak, x, .84, -.20, .20, .27, .14); bol(helm, x, 1.165, -.17, .125, .145, .155); const viz = zet(new THREE.SphereGeometry(1, 16, 8, .55, 2.05, 1.15, .62), spg_(), x, 1.165, -.165); viz.scale.set(.128, .148, .158); viz.castShadow = false;
    for (const k of [1, -1]) { buis([x + k * .18, 1.0, -.18], [x + k * .20, .80, .08], .05, pak); buis([x + k * .20, .80, .08], [x + k * .13, .90, .32], .042, pak); bol(wit, x + k * .13, .90, .34, .045, .045, .05); buis([x + k * .07, 1.05, -.09], [x + k * .06, .66, -.03], .022, rood); }
  }
  const stuur = zet(new THREE.TorusGeometry(.155, .015, 8, 28), stof, .35, .92, .40); stuur.rotation.x = -.42; stuur.castShadow = false; buis([.35, .92, .40], [.35, .82, .62], .02, stof); const notas = zet(new THREE.BoxGeometry(.2, .012, .26), wit, -.35, .86, .32); notas.rotation.x = -.5;
  const binnen = new THREE.Group(); groep.children.slice(binnen0).forEach(o => binnen.add(o)); binnen.scale.set(.92, .975, 1); groep.add(binnen);

  // Wielen: "as" stuurt, "rol" draait. Band, velg met spaken, remschijf en rode remklauw
  const bandM = new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: .88 }), velgM = new THREE.MeshStandardMaterial({ color: "#0d0e10", roughness: .42, metalness: .1, envMapIntensity: .9 }), staal = new THREE.MeshStandardMaterial({ color: "#8d9197", roughness: .35, metalness: .9 }), geel = new THREE.MeshStandardMaterial({ color: "#e3b81c", roughness: .8 });
  const R = WIEL.r, prof = [[.222, -.095], [.232, -.105], [.262, -.112], [.290, -.104], [R - .003, -.088], [R, -.06], [R, .06], [R - .003, .088], [.290, .104], [.262, .112], [.232, .105], [.222, .095]].map(([r, x]) => new THREE.Vector2(r, x));
  const band = new THREE.LatheGeometry(prof, 56).rotateZ(-Math.PI / 2), bed = new THREE.LatheGeometry([[.222, -.095], [.205, -.07], [.200, .05], [.212, .085], [.224, .098], [.230, .104]].map(([r, x]) => new THREE.Vector2(r, x)), 40).rotateZ(-Math.PI / 2); velgM.side = THREE.DoubleSide;
  const spaak = new THREE.BoxGeometry(.022, .155, .021, 1, 4, 1); { const a = spaak.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) + .0775, u = y / .155; a.setXYZ(i, a.getX(i) * (1 + .4 * (1 - u)) + .062 + .026 * u * u, y + .052, a.getZ(i) * (1.25 - .35 * u + .9 * Math.max(0, u - .75) * 2)); } spaak.computeVertexNormals(); }
  const SP = 15;
  for (const z of [1, -1]) for (const k of [1, -1]) {
    const as = new THREE.Group(), rol = new THREE.Group(), kant = new THREE.Group(); as.position.set(k * (z > 0 ? STAND.xv : STAND.xa), STAND.r, z > 0 ? STAND.voor : STAND.achter); as.scale.set(1, STAND.r / R, STAND.r / R); groep.add(as); as.add(rol); kant.rotation.y = k > 0 ? 0 : Math.PI; rol.add(kant);
    zet(band, bandM, 0, 0, 0, kant); zet(bed, velgM, 0, 0, 0, kant).castShadow = false;
    const sp = new THREE.InstancedMesh(spaak, velgM, SP), m = new THREE.Matrix4(); for (let i = 0; i < SP; i++) sp.setMatrixAt(i, m.makeRotationX(i / SP * Math.PI * 2)); kant.add(sp);
    zet(new THREE.CylinderGeometry(.052, .066, .03, 20).rotateZ(-Math.PI / 2), velgM, .062, 0, 0, kant).castShadow = false; zet(new THREE.CylinderGeometry(.022, .024, .016, 14).rotateZ(-Math.PI / 2), staal, .082, 0, 0, kant).castShadow = false;
    for (let i = 0; i < 5; i++) { const h = i / 5 * 6.283; zet(new THREE.CylinderGeometry(.007, .007, .01, 6).rotateZ(Math.PI / 2), staal, .08, Math.cos(h) * .038, Math.sin(h) * .038, kant).castShadow = false; }
    for (const h of [.35]) { const l = zet(new THREE.TorusGeometry(.272, .005, 4, 10, .22).rotateY(Math.PI / 2), geel, .1115, 0, 0, kant); l.rotation.x = h; l.castShadow = false; }
    zet(new THREE.CylinderGeometry(.158, .158, .022, 32).rotateZ(Math.PI / 2), staal, 0, 0, 0, kant).castShadow = false;
    const klauw = zet(new THREE.TorusGeometry(.142, .032, 8, 8, 1).rotateY(Math.PI / 2), rood, k * .012, 0, 0, as); klauw.rotation.x = z > 0 ? 2.7 : -.5; klauw.castShadow = false;
    wielen.push({ as, rol, voor: z > 0 });
  }
  // Spoiler
  const vleugel = new THREE.Group(); vleugel.scale.x = .83; vleugel.position.set(0, -.061, -.033); groep.add(vleugel);
  const px = (x, y) => new THREE.Vector2((1042.5 - x) / 357, (1098 - y) / 357);
  const plaat = (punten, dik, mat, x) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(punten.map(q => px(...q))), { depth: dik, bevelEnabled: false }).rotateY(-Math.PI / 2), m = new THREE.Mesh(e, mat); m.position.x = x + dik / 2; m.castShadow = true; groep.add(m); return m; };
  const schuin = (m, k) => { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + k * (a.getY(i) - 1.42) * -.16); m.geometry.computeVertexNormals(); vleugel.add(m); };
  for (const k of [1, -1]) {
    schuin(plaat([[1556, 634], [1600, 624], [1622, 604], [1642, 578], [1652, 573], [1722, 569], [1716, 592], [1700, 632], [1662, 664], [1640, 700], [1612, 668]], .026, zwart, k * .60), k);
    schuin(plaat([[1628, 688], [1646, 652], [1702, 630], [1694, 648], [1662, 668], [1641, 701]], .026, rood, k * .606), k);
  }
  const blad = (vorm, mat) => { const N = 20, M = vorm.length, p = [], i2 = []; for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * .60, b = 1 - (x / .6) ** 2; for (const [z, y] of vorm) p.push(x, y + .093 * b, z + .09 * b); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, c = i * M + (j + 1) % M; i2.push(a, c, a + M, c, c + M, a + M); } const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); e.setIndex(i2); const f = e.toNonIndexed(); f.computeVertexNormals(); const m = zet(f, mat, 0, 0, 0, vleugel); mat.side = THREE.DoubleSide; return m; };
  blad([[-1.665, 1.415], [-1.69, 1.432], [-1.78, 1.440], [-1.878, 1.462], [-1.878, 1.448], [-1.78, 1.412], [-1.70, 1.402]], zwart.clone()); blad([[-1.872, 1.468], [-1.898, 1.476], [-1.900, 1.444], [-1.874, 1.442]], rood.clone());
  // Dakhapper, haaienvin, antenne, spiegels, uitlaat
  const dak0 = groep.children.length;
  plaat([[984, 598], [981, 582], [1000, 577], [1094, 580], [1098, 590]], .27, zwart, 0); plaat([[979, 585], [980, 580], [1000, 575], [1000, 577], [984, 582]], .275, rood, 0); zet(new THREE.PlaneGeometry(.24, .022), diep, 0, 1.422, .1745);
  plaat([[1415, 598], [1436, 579], [1476, 577], [1474, 604]], .025, zwart, 0);
  const antenne = zet(new THREE.CylinderGeometry(.003, .005, .30, 5), zwart, 0, 1.58, -.62); antenne.rotation.x = -.2; for (const o of groep.children.slice(dak0)) { o.position.y -= .008; o.position.z -= .04; }
  const spg = new THREE.SphereGeometry(1, 24, 16); { const a = spg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); a.setXYZ(i, x * (1 - .12 * (y < 0 ? -y : 0)), y < 0 ? y * .8 : y, z < 0 ? Math.max(z, -.38) : z); } spg.computeVertexNormals(); }
  const lakrood = new THREE.MeshPhysicalMaterial({ color: "#e0190f", roughness: .35, clearcoat: 1, clearcoatRoughness: .05 }), spiegelglas = new THREE.MeshStandardMaterial({ color: "#aebccb", metalness: 1, roughness: .04 });
  for (const k of [1, -1]) { const s = zet(spg, lakrood, k * .912, .988, .654); s.scale.set(.118, .075, .105); s.rotation.y = k * -.18; const o = zet(new THREE.SphereGeometry(1, 18, 8, 0, 7, 1.75, 1.4), zwart, k * .909, .983, .654); o.scale.set(.112, .074, .10); zet(new THREE.BoxGeometry(.15, .035, .07), zwart, k * .815, .93, .67).rotation.z = k * .35; const gl = zet(new THREE.CircleGeometry(.5, 24), spiegelglas, k * .909, .988, .611); gl.scale.set(.19, .115, 1); gl.rotation.y = Math.PI + k * -.18; }
  zet(new THREE.CylinderGeometry(.040, .040, .10, 24, 1, true).rotateX(Math.PI / 2), Object.assign(staal.clone(), { side: THREE.DoubleSide }), .405, .262, -1.89); zet(new THREE.CircleGeometry(.039, 20).rotateY(Math.PI), diep, .405, .262, -1.90);
  // Zachte schaduw onder de wagen, zodat hij op de grond staat
  { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const q = c.getContext("2d"); for (let i = 0; i < 12; i++) { q.fillStyle = "rgba(0,0,0,.17)"; q.fillRect(4 + i * 1.4, 4 + i * 1.6, 56 - i * 2.8, 120 - i * 3.2); } const m = zet(new THREE.PlaneGeometry(2.3, 4.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), 0, .018, .05); m.castShadow = false; }
  return { soort, groep, wielen, vlammen: [], verf() {}, rem: v => rem.value = v, thema: foto => { hemel.value = foto; inSneeuw.value = THEMA.sneeuw ? 1 : 0; bandM.color.set(THEMA.sneeuw ? "#5b6068" : "#1b1c1e"); }, bij: (t, s = 0) => { antenne.rotation.z = Math.sin(t * 23) * .04; opAuto.value = (.30 + .42 * Math.min(1, s / 1400)) * SNEEUW.opAuto / .75; } };
}
let _vlek; function vlek() { if (_vlek) return _vlek; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.3, "rgba(255,255,255,.4)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return _vlek = new THREE.CanvasTexture(c); }
