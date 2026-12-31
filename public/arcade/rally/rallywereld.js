// ============================================================
//  DE WERELD VAN DE RALLY: velden, weg, bossen, publiek
//  Hier wordt alleen getekend. Rijden zit in game.js.
// ============================================================

const doekje = (b, h, f) => { const c = document.createElement("canvas"); c.width = b; c.height = h; f(c.getContext("2d"), b, h); return c; };
const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
let _z = 11; const kans = () => (_z = (_z * 16807) % 2147483647) / 2147483647;
const kies = l => l[Math.floor(kans() * l.length)];

// Trekt een doorsnede (rij van [zijwaarts, hoogte, u]) langs de weg
function trek(route, vorm, mat, { van = 0, tot = route.punten.length - 1, uvLengte = 1, los = 0 } = {}) {
  const pos = [], uv = [], idx = [], L = route.punten, K = vorm.length;
  for (let i = van; i <= tot; i++) {
    const q = L[i], b = pos.length / 3;
    vorm.forEach(([a, h, u], k) => { pos.push(q.p.x + q.r.x * a + q.n.x * (h + los), q.p.y + q.r.y * a + q.n.y * (h + los), q.p.z + q.r.z * a + q.n.z * (h + los)); uv.push(u === undefined ? k / (K - 1) : u, i / uvLengte); });
    if (i > van) for (let k = 0; k < K - 1; k++) idx.push(b - K + k, b - K + k + 1, b + k, b + k, b - K + k + 1, b + k + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

function maakRallyWereld(route, BAAN, hdri) {
  _z = 11 + zaad * 7919;                                    // zelfde zaad = zelfde bomen
  const R = LANDSCHAP, RUIS = maakRuis(zaad);
  const SN = THEMA.sneeuw, scene = new THREE.Scene(), klok = [], L = route.punten, H = route.half, W = H + route.kerb;
  scene.fog = new THREE.Fog(LUCHT.nevel, LUCHT.nevelVan, LUCHT.nevelTot);
  // --- Lucht en licht: komen uit onze eigen lucht, zie lucht.js ---
  const koepel = maakLuchtkoepel(hdri.foto); koepel.renderOrder = -1; koepel.frustumCulled = false; scene.add(koepel); klok.push((t, dt, oog) => koepel.position.copy(oog));
  scene.add(new THREE.HemisphereLight(LUCHT.hemel, LUCHT.grond, LUCHT.vul));
  const ZON = zonRichting(LUCHT.zonHoogte), zon = new THREE.DirectionalLight(LUCHT.zonKleur, LUCHT.zon); zon.castShadow = true; zon.shadow.mapSize.set(SCHADUW.kaart, SCHADUW.kaart); zon.kant = ZON.clone().multiplyScalar(170);
  Object.assign(zon.shadow.camera, { left: -SCHADUW.breed, right: SCHADUW.breed, top: SCHADUW.hoog, bottom: -SCHADUW.hoog, near: 0, far: SCHADUW.diep }); zon.shadow.radius = zachtAan ? 1 : 0; zon.shadow.bias = -.0006; zon.shadow.normalBias = .07; scene.add(zon, zon.target);

  // --- Terrein: volgt de hoogte van de weg en golft verderop ---
  const steek = L.filter((_, i) => i % 5 === 0), gladd = (a, b, v) => { const t = klem((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const bij = (x, z) => { let s = 0, g = 0, m = 1e9; for (const q of steek) { const dx = q.p.x - x, dz = q.p.z - z, d = dx * dx + dz * dz, w = 1 / ((d + 4) * (d + 4)); s += w; g += w * q.p.y; if (d < m) m = d; } return [Math.sqrt(m), g / s]; };
  const doos = new THREE.Box3(); L.forEach(q => doos.expandByPoint(q.p));
  // De ruis zelf. Eerst verschuiven we x en z met trage ruis: zo kronkelen de dalen en lijkt het minder gemaakt.
  const golf = (x, z) => {
    const sx = x + 60 * RUIS.ruis(x / 190 + 9, z / 190), sz = z + 60 * RUIS.ruis(x / 190, z / 190 + 23);
    const h = RUIS.lagen(sx / R.schaal, sz / R.schaal, R.lagen, R.ruwheid, R.kam);
    return R.hoogte * (h > 0 ? h * 1.25 : h * .45);     // dalen minder diep dan de toppen hoog zijn
  };
  // Vijver: een kuil in de grond. rond() geeft 0 in het midden en 1 op de oever.
  const VJ = BAAN.vijver, vq = VJ && L[VJ.op], vijver = VJ && { x: vq.p.x + vq.r.x * VJ.opzij, z: vq.p.z + vq.r.z * VJ.opzij, peil: vq.p.y - VJ.diep, rx: VJ.lang, rz: VJ.breed, hoek: Math.atan2(vq.t.z, vq.t.x) };
  const rond = (x, z) => { if (!vijver) return 99; const a = x - vijver.x, b = z - vijver.z, c = Math.cos(vijver.hoek), s = Math.sin(vijver.hoek), h = Math.atan2(b, a); return Math.hypot((a * c + b * s) / vijver.rx, (b * c - a * s) / vijver.rz) * (1 + .10 * Math.sin(h * 3 + 1) + .05 * Math.sin(h * 5)); };
  const kuil = (x, z, h) => { const q = rond(x, z); return q > 1.7 ? h : h + (vijver.peil + klem((q - 1) * 5, -1.8, .9) - h) * (1 - gladd(1.1, 1.7, q)); };
  const hoogte = (x, z) => { const [d, y] = bij(x, z); return [kuil(x, z, y - 1.7 * (1 - gladd(W + 7, W + 15, d)) - .15 + golf(x, z) * gladd(R.vrij, R.vrij + 130, d) + .5 * RUIS.lagen(x / 26, z / 26, 2, .5, 0) * gladd(W + 8, W + 30, d)), d]; };
  const mid = doos.getCenter(V3()), CEL = 7, gx = Math.ceil((doos.max.x - doos.min.x + 760) / CEL), gz = Math.ceil((doos.max.z - doos.min.z + 760) / CEL);
  const gp = new Float32Array((gx + 1) * (gz + 1) * 3), gd = new Float32Array((gx + 1) * (gz + 1)), gi = []; let n = 0;
  for (let j = 0; j <= gz; j++) for (let i = 0; i <= gx; i++) { const x = doos.min.x - 380 + i * CEL, z = doos.min.z - 380 + j * CEL; const [hy, hd] = hoogte(x, z); gd[n / 3] = hd; gp[n++] = x; gp[n++] = hy; gp[n++] = z; if (i < gx && j < gz) { const a = j * (gx + 1) + i, b = a + gx + 1; gi.push(a, b, a + 1, a + 1, b, b + 1); } }
  // Snel opvragen: hoogte van de grond en afstand tot de weg, uit het rooster dat er al is
  const uitRooster = (l, stap, k) => (x, z) => { const a = klem((x - doos.min.x + 380) / CEL, 0, gx - .001), b = klem((z - doos.min.z + 380) / CEL, 0, gz - .001), i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, q = (m, o) => l[((j + o) * (gx + 1) + i + m) * stap + k], [A, B, C, D] = [q(0, 0), q(1, 0), q(0, 1), q(1, 1)]; return f + g < 1 ? A + (B - A) * f + (C - A) * g : D + (C - D) * (1 - f) + (B - D) * (1 - g); };
  const yOp = uitRooster(gp, 3, 1), dOp = uitRooster(gd, 1, 0);

  // --- Bossen: grote stukken uit trage ruis, liefst op de toppen. Langs de weg enkel waar baan.js het zegt ---
  const K = reeksKans(97 + zaad), bomen = { beuk: [], eik: [], populier: [], wilg: [], struik: [], spar: [], spar2: [] }, groen = () => { const a = K(); return new THREE.Color().setHSL(.10 + Math.pow(K(), .6) * .13, .22 + a * .3, .72 + K() * .2); };
  const zones = (BAAN.bossen || []).map(([a, b]) => L.slice(a, b).filter((_, i) => i % 6 === 0)), gemY = L.reduce((s, q) => s + q.p.y, 0) / L.length;
  for (let x = doos.min.x - 350; x < doos.max.x + 350; x += BOOM.bosAfstand) for (let z = doos.min.z - 350; z < doos.max.z + 350; z += BOOM.bosAfstand) {
    const a = x + (K() - .5) * 5, b = z + (K() - .5) * 5, d = dOp(a, b), oever = rond(a, b); if (d < W + 4 || oever < 2.3) continue;
    let q = RUIS.ruis(a / 150 + 40, b / 150) + .35 * RUIS.ruis(a / 45, b / 45 + 9) + klem((yOp(a, b) - gemY) / 70, -.15, .3) - .30; if (d < 48) q -= .7 * (1 - gladd(30, 48, d));
    for (const zo of zones) { let m = 1e9; for (const p of zo) m = Math.min(m, (p.p.x - a) ** 2 + (p.p.z - b) ** 2); q = Math.max(q, (58 + 26 * RUIS.ruis(a / 38, b / 38) - Math.sqrt(m)) / 60); }
    if (q < 0) continue; const rand = q < .07 || d < W + 9, s = .8 + K() * .45, p = { x: a, y: yOp(a, b) - .15, z: b, d: K() * 6.28, k: groen(), s, bos: true };
    if (SN) { if (rand && K() < .4) bomen.spar2.push({ ...p, s: .22 + K() * .3, k: "#ffffff" }); else if (d > W + 5) bomen[K() < .6 ? "spar" : "spar2"].push({ ...p, s: .7 + K() * .65, k: new THREE.Color().setHSL(.36, .1, .75 + K() * .25) }); continue; }
    if (rand && K() < .55) bomen.struik.push({ ...p, s: 1 + K() * .9 }); else if (d > W + 5.5) bomen[K() < .72 ? "beuk" : "eik"].push(p);
  }
  if (vijver) for (let i = 0; i < 30; i++) {                  // wilgen en struiken rond de vijver, maar niet in het zicht van de weg
    const h = i / 30 * 6.283, u = V3(Math.cos(h), 0, Math.sin(h)), weg = u.dot(vq.r) * Math.sign(VJ.opzij); if (weg < .15) continue; let r = 8; while (rond(vijver.x + u.x * r, vijver.z + u.z * r) < 1.14 + K() * .12) r += .7;
    const x = vijver.x + u.x * r, z = vijver.z + u.z * r; if (dOp(x, z) > W + 5) bomen[SN ? "spar2" : K() < .4 ? "wilg" : "struik"].push({ x, y: yOp(x, z) - .1, z, d: K() * 6, k: groen(), s: SN ? .3 + K() * .7 : .6 + K() * .6 }); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(gp, 3)); tg.setAttribute("aoT", new THREE.BufferAttribute(aoTerrein(gp, gx + 1, gz + 1, CEL), 1)); tg.setIndex(gi);
  const voet = aoVoetkaart(doos, 380); tg.computeVertexNormals();
  const VELD = `float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
    vec3 veld(vec2 w, float ver){ vec2 q=mat2(.94,.34,-.34,.94)*w; q.x+=sin(q.y*.006)*18.; float rij=floor(q.y/92.); vec2 c=vec2(floor(q.x/138.+hs(vec2(rij,3.))),rij); vec2 f=vec2(fract(q.x/138.+hs(vec2(rij,3.)))*138.,fract(q.y/92.)*92.); float s=hs(c+7.), l=hs(c+1.)>.5?q.x:q.y; float dicht=1.-smoothstep(60.,260.,ver);
     vec3 k; float ru=ns(w*2.3)*.6+ns(w*.35)*.4;
     if(s<.30) k=mix(vec3(.60,.42,.14),vec3(.78,.59,.25),ru)*(1.-.22*dicht*step(.82,fract(l/3.1)));            // graan
     else if(s<.55) k=mix(vec3(.13,.25,.05),vec3(.25,.38,.10),ru);                                                 // weide
     else if(s<.72) k=mix(vec3(.20,.12,.07),vec3(.31,.20,.12),ru)*(1.-.35*dicht*smoothstep(.3,.7,abs(fract(l/1.5)-.5)*2.));   // geploegd
     else if(s<.88) k=mix(vec3(.10,.22,.07),vec3(.20,.36,.13),ru)*(1.-.5*dicht*step(.55,fract(l/1.6)));           // aardappelen
     else { k=mix(vec3(.15,.27,.07),vec3(.30,.40,.13),ru); k=mix(k,vec3(.72,.05,.03),step(.84,hs(floor(w*5.)))*dicht*step(.45,ns(w*.08))); }     // klaprozen
     float rand=min(min(f.x,138.-f.x),min(f.y,92.-f.y)); return mix(vec3(.13,.21,.06),k,smoothstep(1.2,2.6,rand)); }
`;
  const grondM = (extra = "") => { const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .35 }); m.onBeforeCompile = s => { if (SN) doorschijn(s, { tint: [.62, .80, 1.15], sterk: .45, rond: 1.1 }); else doorschijn(s, { tint: [1.2, 1.15, .35], sterk: .8 * DOORSCHIJN.gras, rond: .25, masker: "smoothstep(0.,.06,material.diffuseColor.g-material.diffuseColor.r)" });
    s.vertexShader = (extra ? "" : "attribute float aoT; ") + "varying float vAoT; varying vec3 vW; varying vec3 vHn;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vAoT=" + (extra ? "1." : "aoT") + "; vHn=normal; vW=(modelMatrix*vec4(position,1.)).xyz;");
    s.uniforms.nGras = { value: oppervlak(SN ? "sneeuwdek" : "gras") }; s.uniforms.nRots = { value: oppervlak("rots") };
    s.uniforms.zonK = { value: zonkaart.beeld }; s.uniforms.zonP = { value: zonkaart.plaats }; s.uniforms.voetK = { value: voet.beeld }; s.uniforms.voetP = { value: voet.plaats };
    s.fragmentShader = "varying float vAoT; uniform sampler2D zonK; uniform vec4 zonP; uniform sampler2D voetK; uniform vec4 voetP; float aoG; varying vec3 vW; varying vec3 vHn; uniform sampler2D nGras, nRots; float steil_, ver_, nat_;\n" + VELD + (SN ? SNEEUWGROND : "") + s.fragmentShader.replace("#include <map_fragment>", `float ver=distance(vW,cameraPosition); vec3 kl=veld(vW.xz,ver);
      float vlak_=abs(normalize(vHn).y), v1=ns(vW.xz*.021)*.6+ns(vW.xz*.067)*.4, v2=ns(vW.xz*.9)*.5+ns(vW.xz*3.7)*.5;
      kl*=.80+.42*v1; kl=mix(kl,kl*vec3(1.12,1.0,.78),smoothstep(.5,.8,ns(vW.xz*.013+7.)));                    // droge en natte vlekken
      vec3 ruig=mix(vec3(.17,.23,.08),vec3(.36,.37,.17),v1*.6+v2*.4), rots=mix(vec3(.27,.24,.20),vec3(.46,.42,.36),v2);
      kl=mix(kl,ruig,smoothstep(.965,.915,vlak_+(v2-.5)*.03)); kl=mix(kl,rots,smoothstep(.83,.74,vlak_+(v2-.5)*.08));     // steil = ruig gras, heel steil = rots
      float bos_=texture2D(zonK,(vW.xz-zonP.xy)*zonP.zw).r; vec3 blad=mix(vec3(.13,.085,.04),vec3(.30,.19,.08),v2*.7+ns(vW.xz*9.)*.3); blad=mix(blad,vec3(.12,.17,.05),smoothstep(.45,.7,v1)*.7); kl=mix(kl,blad,smoothstep(.15,.7,bos_));     // bosgrond: dode bladeren en mos
      ${SN ? "kl=sneeuwdek(vW,vlak_,v1,v2,smoothstep(.15,.7,bos_),ver);" : ""} ${SN && extra ? "{ float u=vUv.x; vec3 vuil=mix(vec3(.46,.44,.43),vec3(.72,.76,.82),smoothstep(.3,.6,v2)); kl=mix(vuil,kl,smoothstep(.0,.20,u+(v2-.5)*.16)); }" : extra} diffuseColor.rgb=kl; steil_=smoothstep(.86,.74,vlak_); ver_=ver; nat_=smoothstep(.52,.80,v1)*(1.-steil_);
      diffuseColor.rgb*=1.-(${SN ? "0." : ".30"})*nat_*${(detailAan ? DETAIL.vocht : 0).toFixed(2)};`).replace("#include <aomap_fragment>", `#include <aomap_fragment>
      reflectedLight.indirectDiffuse*=aoG; reflectedLight.indirectSpecular*=aoG; reflectedLight.directDiffuse*=mix(1.,aoG,.40); reflectedLight.directSpecular*=.35*aoG;
      ${ZONVER} ${SN ? "{ vec3 z_=normalize(cameraPosition-vW); float glin_=step(.9972,hs(floor(vW.xz*34.)+floor(dot(z_,vec3(31.,17.,23.))))); reflectedLight.directSpecular+=reflectedLight.directDiffuse*glin_*(1.-smoothstep(12.,46.,ver_))*2.2; }" : ""}`).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      aoG=vAoT*texture2D(voetK,(vW.xz-voetP.xy)*voetP.zw).r; ${extra ? `aoG*=1.-${(.38 * aoMaat("dalen")).toFixed(2)}*smoothstep(.56,.95,vUv.x);` : ""}   // AO: dal, voet van voorwerpen en berm
      float dicht_=1.-smoothstep(70.,240.,ver_); roughnessFactor=mix(1.,mix(${SN ? ".72,.55" : ".97,.62"},nat_*${DETAIL.vocht.toFixed(2)}),${detailAan ? "1." : "0."});`)
      .replace("#include <normal_fragment_maps>", detailAan ? `{ // normal map: fijn detail dichtbij, grovere bulten verderaf
        vec2 a=texture2D(nGras,vW.xz/2.6).xy*2.-1., b=texture2D(nGras,vW.zx/${SN ? "13." : "19."}).xy*2.-1., kant=abs(vHn.x)>abs(vHn.z)?vW.zy:vW.xy, c=texture2D(nRots,kant/14.).xy*2.-1., e=texture2D(nRots,vW.xz/47.).xy*2.-1.;
        vec2 q=(a*.75*dicht_+b*.55)*(1.-steil_)*${DETAIL.velden.toFixed(2)}+(c*(.4+.6*dicht_)+e*.8)*steil_*${DETAIL.rots.toFixed(2)};
        vec3 w_=normalize(normalize(vHn)+vec3(q.x,0.,-q.y)); normal=normalize((viewMatrix*vec4(w_,0.)).xyz)*faceDirection; }` : ""); }; m.customProgramCacheKey = () => extra + detailAan + aoAan + sssAan + SN; return m; };
  // --- Alles wat naast de weg staat ---
  const vrij = (x, z, r) => { for (const q of steek) if ((q.p.x - x) ** 2 + (q.p.z - z) ** 2 < r * r) return false; return true; };
  const reeks = (geo, mat, lijst, schaduw = true) => { if (!lijst.length) return; const m = new THREE.InstancedMesh(geo, mat, lijst.length), o = new THREE.Object3D(), kl = new THREE.Color(); lijst.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.d || 0, 0); o.scale.set(p.b || p.s || 1, p.s || 1, p.b || p.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, kl.set(p.k || "#ffffff")); }); m.castShadow = schaduw; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const plaats = (i, k, a) => { const q = L[klem(i, 0, L.length - 1)], x = q.p.x + q.r.x * k * a, z = q.p.z + q.r.z * k * a, y = a < W + 6 ? q.p.y - (a > W + 2 ? .3 + (a - W - 2) * .2 : .02) : hoogte(x, z)[0]; return { x, y, z, d: Math.atan2(q.t.x, q.t.z) }; };
  const smelt = delen => { const p = [], no = [], c = [], kl = new THREE.Color(); for (let [g, k] of delen) { g = g.index ? g.toNonIndexed() : g; kl.set(k); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); no.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); c.push(kl.r, kl.g, kl.b); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(no, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; };
  const bult = (r, y, sy, x = 0, z = 0, ruw = .22, fijn = 1) => { const g = new THREE.IcosahedronGeometry(r, fijn), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const f = 1 + ruw * (Math.sin(a.getX(i) * 5 / r + y) * Math.cos(a.getZ(i) * 4 / r + x) + Math.sin(a.getY(i) * 6 / r) * .5) ; a.setXYZ(i, a.getX(i) * f + x, a.getY(i) * f * sy + y, a.getZ(i) * f + z); } g.computeVertexNormals(); return g; };
  const stam = (r, h) => new THREE.CylinderGeometry(r * .7, r, h, 7).translate(0, h / 2, 0);
  const vlak = aoVoorwerp(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .35 }));
  const balen = [];
  const druk = i => route.publiek.some(p => i > p.van - 25 && i < p.tot + 25), tint = () => kies(["#ffffff", "#e8e6c8", "#d5dcc0", "#f4e6b8"]);
  const inBos = i => (BAAN.bossen || []).some(([a, b]) => i > a - 25 && i < b + 25);
  for (let i = 20, soort = 1; i < L.length - 10; i++) {      // rijen langs de weg: populieren, knotwilgen of een haag
    if (i % 170 === 20) soort = Math.floor(K() * 4); const k = soort % 2 ? 1 : -1; if (SN || inBos(i) || (VJ && k === Math.sign(VJ.opzij) && i > VJ.op - 85 && i < VJ.op + 50)) continue;
    const zet = (naam, a, r, s) => { const p = plaats(i, k, a); if (vrij(p.x, p.z, r)) bomen[naam].push({ ...p, s: s + K() * .35, d: K() * 6, k: groen() }); };
    if (soort < 2 && i % 13 === 0 && !druk(i)) zet("populier", W + 5.5, W + 4, .85);
    if (soort === 2 && i % 15 === 0 && !druk(i)) zet("wilg", W + 4.6, W + 3, .9);
    if (soort === 3 && i % 2 === 0 && !druk(i)) zet("struik", W + 3.4, W + 2, .5);
  }
  const vak = (x, z) => Math.round(x / 12) + "," + Math.round(z / 12), bosvak = new Set(Object.values(bomen).flat().filter(p => p.bos).map(p => vak(p.x, p.z)));
  for (let i = 0; i < 260; i++) { const x = doos.min.x - 330 + K() * (doos.max.x - doos.min.x + 660), z = doos.min.z - 330 + K() * (doos.max.z - doos.min.z + 660); if (dOp(x, z) < 26 || rond(x, z) < 1.5) continue;      // losse eiken en strobalen in de velden
    if (SN) { if (K() < .5 && dOp(x, z) > 30) for (let q = 0, m = 1 + K() * 4; q < m; q++) { const a = x + (K() - .5) * 16, b = z + (K() - .5) * 16; if (dOp(a, b) > 24 && rond(a, b) > 1.4) bomen[K() < .5 ? "spar" : "spar2"].push({ x: a, y: yOp(a, b) - .2, z: b, s: .4 + K() * .9, d: K() * 6, k: "#ffffff" }); } continue; }
    if (K() < .45) bomen.eik.push({ x, y: yOp(x, z) - .2, z, s: .9 + K() * .5, d: K() * 6, k: groen() }); else if (K() < .6) for (let q = 0; q < 3; q++) { const a = x + K() * 34, b = z + K() * 34; if (dOp(a, b) > 18 && rond(a, b) > 1.5 && !bosvak.has(vak(a, b))) balen.push({ x: a, y: yOp(a, b), z: b, d: K() * 3 }); } }
  zetBomen(scene, bomen);
  if (SN) {                                                 // rotsblokken, grassprieten en sneeuwpalen
    const rotsen = [], sprieten = []; for (let i = 10; i < L.length - 10; i += 3) for (const k of [-1, 1]) { const a = W + 3.5 + K() * K() * 46, p = plaats(i, k, a); if (!vrij(p.x, p.z, W + 2.5) || rond(p.x, p.z) < 1.1) continue; if (K() < .13 && !druk(i)) for (let q = 0, m = 1 + K() * 3; q < m; q++) { const x = p.x + (K() - .5) * 4, z = p.z + (K() - .5) * 4; if (vrij(x, z, W + 3)) rotsen.push({ x, y: hoogte(x, z)[0] - .1, z, d: K() * 6, s: .35 + K() ** 2 * 1.9, b: .8 + K() * .7, h: .7 + K() * .5 }); }
      if (K() < .6) for (let q = 0; q < 5; q++) { const x = p.x + (K() - .5) * 5, z = p.z + (K() - .5) * 5; if (vrij(x, z, W + .4)) sprieten.push({ x, y: dOp(x, z) < W + 6 ? p.y - .05 : hoogte(x, z)[0] - .04, z, d: K() * 6, s: .7 + K() * .9, k: ["#b89f6e", "#a58a5a", "#cdb98c"][q % 3] }); } }
    zetRotsen(scene, rotsen, sprieten);
    const paal = [], band = []; for (let i = 14; i < L.length - 5; i += 36) for (const k of [-1, 1]) if (!druk(i)) { const p = plaats(i, k, W + .7); if (vrij(p.x, p.z, W - .2)) paal.push(p); }
    reeks(smelt([[new THREE.CylinderGeometry(.035, .04, 1.9, 6).translate(0, .95, 0), "#e8e6e0"], [new THREE.CylinderGeometry(.043, .043, .34, 6).translate(0, 1.62, 0), "#d2261c"], [new THREE.CylinderGeometry(.043, .043, .20, 6).translate(0, 1.10, 0), "#d2261c"]]), vlak, paal);
  }

  // --- De grond zelf, nu we weten waar bomen staan ---
  const zonkaart = maakZonkaart(doos, 380, ZON, yOp, Object.entries(bomen).flatMap(([n, l]) => l.map(p => ({ x: p.x, y: p.y, z: p.z, bos: p.bos, h: SOORTEN[n].h * p.s, r: SOORTEN[n].r * p.s }))));
  const veld = new THREE.Mesh(tg, grondM()); veld.receiveShadow = true; scene.add(veld);
  // Berm: gras met een vuile rand naast de weg
  const berm = grondM("float u=vUv.x; float r=ns(vW.xz*1.7)*.6+ns(vW.xz*6.)*.4; vec3 gr=mix(vec3(.12,.22,.05),vec3(.34,.42,.13),r); vec3 aa=mix(vec3(.24,.17,.10),vec3(.38,.29,.18),r); gr=mix(aa,gr,smoothstep(.02,.34,u+(r-.5)*.3)); kl=mix(gr,kl,smoothstep(.72,.95,u));"); berm.defines = { USE_UV: "" }; berm.side = THREE.DoubleSide;
  for (const k of [-1, 1]) scene.add(trek(route, k > 0 ? [[H - .25, -.05, 0], [H + 1.2, .02, .2], [W, .06, .5], [W + 2, -.15, .75], [W + 6, -1.1, 1]] : [[-W - 6, -1.1, 1], [-W - 2, -.15, .75], [-W, .06, .5], [-H - 1.2, .02, .2], [-H + .25, -.05, 0]], berm));

  // --- De weg: betonplaten of grind ---
  const wegvorm = [-1, -.6, -.2, .2, .6, 1].map((a, i) => [a * H, -.02 * a * a, i / 5]);
  const weg = naam => { const o = oppervlak(naam), m = new THREE.MeshStandardMaterial({ map: o.kleur, normalMap: detailAan ? o.normal : null, roughnessMap: detailAan ? o.ruw : null, aoMap: aoAan && AO.spleten ? o.ruw : null, aoMapIntensity: 1, roughness: detailAan ? 1 : .92, envMapIntensity: detailAan ? .75 : .4 });
    m.onBeforeCompile = s => { s.uniforms.zonK = { value: zonkaart.beeld }; s.uniforms.zonP = { value: zonkaart.plaats }; s.vertexShader = "varying vec3 vW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;"); s.fragmentShader = "varying vec3 vW; uniform sampler2D zonK; uniform vec4 zonP;\n" + s.fragmentShader.replace("#include <aomap_fragment>", "#include <aomap_fragment>\n" + ZONVER); }; m.customProgramCacheKey = () => "weg"; return m; };
  const mats = {}; for (const v of route.grond) mats[v.soort] ||= weg(v.soort);
  for (const v of route.grond) scene.add(trek(route, wegvorm, mats[v.soort], { van: v.van, tot: v.tot, uvLengte: v.soort === "beton" ? 10 : 8.4 }));

  const baal = smelt([[new THREE.CylinderGeometry(.85, .85, 1.3, 18).rotateX(Math.PI / 2).translate(0, .82, 0), "#c79f4c"]]); reeks(baal, vlak, balen);
  // Strobalen aan de buitenkant van scherpe bochten, met lint ervoor
  const lint = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: tex(doekje(64, 16, g => { g.fillStyle = "#f5f3ee"; g.fillRect(0, 0, 64, 16); g.fillStyle = "#d2261c"; g.beginPath(); g.moveTo(0, 16); g.lineTo(16, 0); g.lineTo(48, 0); g.lineTo(32, 16); g.fill(); })) }); lint.map.rotation = Math.PI / 2;
  const stro = [], bordjes = [];
  for (const b of route.bochten) if (b.straal < 45) { const k = -Math.sign(b.hoek); for (let i = b.van + 2; i < b.tot; i += 3) { const p = plaats(i, k, W + .5); if (vrij(p.x, p.z, W - .4)) stro.push({ ...p, s: 1.3, b: 1, k: tint() }); }
    for (const f of [.35, .55, .75]) { const i = Math.round(b.van + (b.tot - b.van) * f), p = plaats(i, k, W + 1.7); bordjes.push([p, Math.sign(b.hoek), i]); } }
  reeks(smelt([[new THREE.BoxGeometry(.9, .75, 2.3).translate(0, .37, 0), "#d3ab55"], [new THREE.BoxGeometry(.92, .06, 2.32).translate(0, .55, 0), "#8a6a2c"], [new THREE.BoxGeometry(.92, .06, 2.32).translate(0, .22, 0), "#8a6a2c"]]), vlak, stro);
  const pijlbord = [1, -1].map(r => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: tex(doekje(128, 128, g => { g.fillStyle = "#d2261c"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#fff"; g.lineWidth = 24; g.beginPath(); const x = r > 0 ? [40, 88] : [88, 40]; g.moveTo(x[0], 18); g.lineTo(x[1], 64); g.lineTo(x[0], 110); g.stroke(); })) }));
  for (const [p, r, i] of bordjes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), pijlbord[r > 0 ? 0 : 1]), c = L[Math.max(0, i - 28)].p; m.position.set(p.x, p.y + 1.75, p.z); m.lookAt(c.x, p.y + 1.75, c.z); scene.add(m); }

  // --- Supporters, vlaggen en spandoeken: zie publiek.js ---
  const mensen = [], groepen = [], borden = [], vlaggen = [];
  for (const z of route.publiek) for (const k of [-1, 1]) {
    if (z.bocht && k === Math.sign(z.bocht) && z.straal < 20) continue; const groep = [];
    for (let i = z.van; i < z.tot; i++) for (let rij = 0; rij < 2; rij++) { const p = plaats(i, k, W + 2.5 + rij * 1.0 + kans() * .7); if (kans() < (rij ? .42 : .66) && vrij(p.x, p.z, W + 1.8)) groep.push({ ...p, d: p.d + k * (Math.PI / 2 + .3) + (kans() - .5) * .8, s: .94 + kans() * .14 }); }
    for (let i = z.van + 7; i < z.tot; i += 19) vlaggen.push(plaats(i, k, W + 2.5));
    for (let i = z.van + (k > 0 ? 12 : 24); i < z.tot - 4; i += 34) { const p = plaats(i, k, W + 5.2); if (vrij(p.x, p.z, W + 4)) borden.push({ ...p, d: p.d + Math.PI - k * .55 }); }
    mensen.push(...groep); groepen.push(groep); scene.add(trek(route, [[k * (W + 2), .82], [k * (W + 2), .97]], lint, { van: z.van, tot: z.tot, uvLengte: .6 }));
  }
  maakPubliek(scene, groepen, borden, klok);
  const doeken = [["#17181a", "#f3c81d", "#d8281c"]].map(c => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .9, map: tex(doekje(96, 64, g => c.forEach((k, i) => { g.fillStyle = k; g.fillRect(i * 32, 0, 32, 64); }))) }));
  doeken[0].onBeforeCompile = s => doorschijn(s, { tint: [1.1, 1, .85], sterk: 1.4 * DOORSCHIJN.vlag, eigen: .5, rond: .8 }); doeken[0].customProgramCacheKey = () => "vlag" + sssAan;
  const vg = new THREE.PlaneGeometry(1.5, 1, 8, 1).translate(.75, 0, 0), vg0 = vg.attributes.position.array.slice(); klok.push(t => { const a = vg.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(vg0[i * 3] * 4 - t * 7) * .16 * vg0[i * 3]); a.needsUpdate = true; });
  const mast = new THREE.CylinderGeometry(.03, .03, 3.4, 5), mastM = new THREE.MeshStandardMaterial({ color: "#d9d9d4" }); vlaggen.forEach((p, i) => { const m = new THREE.Mesh(mast, mastM), v = new THREE.Mesh(vg, doeken[0]); m.position.set(p.x, p.y + 1.7, p.z); v.position.set(p.x, p.y + 2.9, p.z); v.rotation.y = .6; v.castShadow = true; scene.add(m, v); });

  // --- Ambient occlusion: donkere voet onder alles wat op de grond staat ---
  for (const [naam, l] of Object.entries(bomen)) for (const p of l) voet.vlek(p.x, p.z, SOORTEN[naam].r * p.s * .8, SOORTEN[naam].r * p.s * .8, 0, p.bos ? .3 : .55);
  for (const p of balen) voet.vlek(p.x, p.z, 1.9, 1.9, 0, .6); voet.beeld.needsUpdate = true;
  if (aoMaat("voet")) {                                      // mensen, strobalen en palen zijn te klein voor de grote kaart: die krijgen een eigen vlekje
    const vm = new THREE.MeshBasicMaterial({ map: vlek(), color: "#000", transparent: true, opacity: .5 * Math.min(1.6, AO.voet), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), vlk = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    for (const [lijst, m] of [[mensen, 1.5], [stro, 3.4]]) { const r = reeks(vlk, vm, lijst.map(p => ({ x: p.x, y: p.y + .05, z: p.z, d: p.d, s: m })), false); if (r) r.receiveShadow = false; }
  }

  // --- Opblaasbogen: start, tussentijd en finish ---
  const basis = new THREE.Matrix4();
  const boog = (i, woord, kleur) => { const q = L[i], g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: kleur, roughness: .45 }), B = W + .9;
    for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(.75, 5.2, 6, 14), m); p.position.set(k * B, 2.9, 0); p.castShadow = true; g.add(p); }
    const d = new THREE.Mesh(new THREE.CapsuleGeometry(.85, 2 * B - .4, 6, 14).rotateZ(Math.PI / 2), m); d.position.y = 6.3; d.castShadow = true; g.add(d);
    const doek = tex(doekje(1536, 160, x => { x.fillStyle = "#fff"; x.fillRect(0, 0, 1536, 160); x.fillStyle = kleur; x.font = 'italic 800 140px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(woord, 768, 88); }));
    for (const z of [-.9, .9]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2 * B - 2.4, 1.36), new THREE.MeshBasicMaterial({ map: doek })); b.position.set(0, 6.3, z); if (z < 0) b.rotation.y = Math.PI; g.add(b); }
    basis.makeBasis(q.r, V3(0, 1, 0), q.r.clone().cross(V3(0, 1, 0))); g.quaternion.setFromRotationMatrix(basis); g.position.copy(q.p); scene.add(g); };
  boog(route.start + 3, "START", "#c8261b"); route.poorten.forEach((i, k) => boog(i, "SPLIT " + (k + 1), "#1b4c9c")); boog(route.finish, "FINISH", "#c8261b");
  const blokjes = tex(doekje(512, 128, g => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? "#17181b" : "#f4f4f4"; g.fillRect(x * 32, y * 32, 32, 32); } })); for (const i of [route.start + 3, route.finish]) scene.add(trek(route, [[-H, 0, 0], [H, 0, 1]], new THREE.MeshStandardMaterial({ map: blokjes, roughness: .8 }), { van: i, tot: i + 2, uvLengte: 2, los: .05 }));

  const start = maakStart(scene, L[route.start], H, klok);                             // startklok en starter, zie start.js
  const spiegels = maakSpiegels(scene, route, BAAN, hdri.foto, vijver, yOp);     // plassen en vijver, zie spiegel.js
  const deeltjes = maakDeeltjes(scene, zonkaart, ZON);                               // zie deeltjes.js

  // --- Stof, modder en bandensporen ---
  const gloed = vlek(), pluis = []; for (let i = 0; i < (SN ? 220 : 130); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gloed, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pluis.push({ s, l: 0, v: V3() }); }
  let pi = 0; const rook = (p, v, kleur, groot = 1, gloeit = false) => { const q = pluis[pi++ % pluis.length]; q.l = 1; q.g = groot; q.s.position.copy(p); q.v.copy(v); q.s.material.color.set(kleur); q.s.material.blending = gloeit ? THREE.AdditiveBlending : THREE.NormalBlending; q.s.visible = true; q.gl = gloeit; };
  const MAX = 900, sp = new Float32Array(MAX * 12), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setIndex([...Array(MAX).keys()].flatMap(i => [i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3]));
  const sm = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: THEMA.spoor, transparent: true, opacity: SN ? .30 : .38, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 })); sm.frustumCulled = false; scene.add(sm);
  let si = 0; const vs2 = [null, null], spoor = (w, a, b) => { const o = vs2[w]; if (o && a) { sp.set([...o[0].toArray(), ...o[1].toArray(), ...a.toArray(), ...b.toArray()], (si++ % MAX) * 12); sg.attributes.position.needsUpdate = true; } vs2[w] = a ? [a, b] : null; };
  klok.push((t, dt, oog) => { for (const q of pluis) if (q.l > 0) { q.l -= dt * (q.gl ? 2.6 : .85); q.v.multiplyScalar(1 - Math.min(.9, dt * 1.6)); q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(q.g * (q.gl ? .5 : 1 + (1 - q.l) * (SN ? 2.6 : 4))); q.s.material.opacity = Math.max(0, q.l) * (q.gl ? 1 : SN ? .46 * klem((q.s.position.distanceTo(oog) - 2.5) / 6, .12, 1) : .6); if (q.l <= 0) q.s.visible = false; } });
  return { scene, zon, hdri, start, spiegels, deeltjes, rook, spoor, warm: aan => { for (const q of pluis) if (q.l <= 0) q.s.visible = aan; }, bij: (t, dt, oog) => klok.forEach(f => f(t, dt, oog)) };
}
