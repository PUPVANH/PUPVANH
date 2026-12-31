// ============================================================
//  PLANAR REFLECTION: water dat de wereld echt weerspiegelt
//  We zetten een tweede camera ónder het water, precies gespiegeld, en
//  tekenen daarmee de wereld nog eens in een klein beeld. Dat beeld leggen
//  we op het water. Dat kost rekenkracht, dus er is altijd maar één spiegel
//  tegelijk aan: de dichtstbijzijnde. Ander water toont enkel de lucht.
//  Waar het water ligt, kies je in baan.js (plassen en vijver).
// ============================================================

const SPIEGEL = {
  fijn: matchMedia("(pointer: coarse)").matches ? .35 : .55,   // grootte van het spiegelbeeld (1 = even scherp als het spel)
  ver: 150,               // vanaf hoeveel meter de spiegel aangaat
  sterk: .92,             // 0 = geen weerspiegeling, 1 = volle spiegel
  rimpel: 1,              // golfjes
  plas: .50,              // hoeveel van de weg nat ligt (0 tot 1)
};
let spiegelAan = true; try { spiegelAan = localStorage.getItem("maptest-spiegel") !== "uit"; } catch (e) {}

function maakSpiegels(scene, route, BAAN, foto, vijver, yOp) {
  const beeld = new THREE.WebGLRenderTarget(4, 4, { samples: 0 }); beeld.texture.colorSpace = THREE.SRGBColorSpace; beeld.texture.internalFormat = "RGBA8"; beeld.isXRRenderTarget = true;    // zo komt het beeld met dezelfde kleuren uit als het scherm
  const kijk = new THREE.PerspectiveCamera(), matrix = new THREE.Matrix4(), deel = { spiegel: { value: beeld.texture }, matrix_: { value: matrix }, foto: { value: foto }, tijd: { value: 0 } }, water = [];
  const VOOR = `varying vec3 vW; varying vec2 vU; varying float vD; uniform float tijd, aan; uniform sampler2D spiegel, foto; uniform mat4 matrix_;
    float h1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
    ${nevelGLSL()}
    vec3 lucht(vec3 r){ r.y=abs(r.y); r=normalize(r); float h=asin(clamp(r.y,0.,1.))*57.29578; vec3 k=textureLod(foto,vec2(atan(r.z,r.x)/6.2831853+.5,(h+8.)/98.),0.).rgb; return mix(k,nevelKleur(r),smoothstep(1.,-.5,h)*.9); }
    vec3 weerspiegel(vec2 golf, vec3 kijkr){ vec3 r=reflect(kijkr,normalize(vec3(golf.x,1.,golf.y))), l=lucht(r); vec4 p=matrix_*vec4(vW,1.); vec2 u=p.xy/p.w+golf*vec2(.55,.9)*min(1.,9./length(vW-cameraPosition)+.25);
      return aan<.01?l:mix(l,texture2D(spiegel,clamp(u,.002,.998)).rgb,aan); }
    vec2 rimpel(vec2 w,float s){ float e=.12; float a=n1(w*s+tijd*vec2(.5,.32))+.5*n1(w*s*2.3-tijd*vec2(.42,.6)), b=n1((w+vec2(e,0.))*s+tijd*vec2(.5,.32))+.5*n1((w+vec2(e,0.))*s*2.3-tijd*vec2(.42,.6)), c=n1((w+vec2(0.,e))*s+tijd*vec2(.5,.32))+.5*n1((w+vec2(0.,e))*s*2.3-tijd*vec2(.42,.6)); return vec2(a-b,a-c)/e; }`;
  const maak = (geo, vlak, binnen, extra = {}) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...deel, aan: { value: 0 }, ...extra },
      vertexShader: "attribute float diepte; varying vec3 vW; varying vec2 vU; varying float vD; void main(){ vU=uv; vD=diepte; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }",
      fragmentShader: `${VOOR}\n uniform sampler2D masker; void main(){ vec3 naar=vW-cameraPosition; float ver=length(naar); vec3 k=naar/ver; float schuin=1.-abs(k.y); ${binnen}\n float nv=smoothstep(${LUCHT.nevelVan.toFixed(1)},${LUCHT.nevelTot.toFixed(1)},ver); gl_FragColor=vec4(mix(kleur,nevelKleur(k),nv),dek); }` }));
    m.renderOrder = 1; m.receiveShadow = false; scene.add(m); water.push({ m, vlak, aan: m.material.uniforms.aan }); return m;
  };

  // Plassen: een dun laagje op de weg. Ruis beslist waar het water blijft staan, vooral in de wielsporen.
  const H = route.half, RP = maakRuis(31), plasK = [];
  for (const [van, tot] of BAAN.plassen || []) {
    const g = trek(route, [-1, -.6, -.2, .2, .6, 1].map((a, i) => [a * H * .97, -.02 * a * a, i / 5]), null, { van, tot, uvLengte: tot - van, los: .012 }).geometry, a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setY(i, Math.floor(i / 6) / (tot - van)); g.setAttribute("diepte", new THREE.BufferAttribute(new Float32Array(a.count), 1));
    // Waar staat water? Eén keer uitgerekend, zodat het spel ook weet waar de wielen moeten spatten
    const b = 64, l = (tot - van) * 6, dat = new Uint8Array(b * l * 4), n = (x, z, f, o) => .5 + .5 * RP.ruis(x * f + o, z * f + o * 2.3), px = V3();
    for (let j = 0; j < l; j++) { const q = route.punten[Math.min(tot, van + Math.round(j / 6))]; for (let i = 0; i < b; i++) { const x = (i + .5) / b * 2 - 1; px.copy(q.p).addScaledVector(q.r, x * H).addScaledVector(q.t, j / 6 - Math.round(j / 6)); dat[(j * b + i) * 4] = 255 * klem(.5 + n(px.x, px.z, .21, 3) * .62 + n(px.x, px.z, .7, 9) * .26 + n(px.x, px.z, 2.6, 5) * .10 + .10 * Math.exp(-(((Math.abs(x) - .42) * 5) ** 2)) - (.88 - SPIEGEL.plas * .62), 0, 1); dat[(j * b + i) * 4 + 3] = 255; } }
    const masker = new THREE.DataTexture(dat, b, l); masker.minFilter = masker.magFilter = THREE.LinearFilter; masker.needsUpdate = true; plasK.push({ van, tot, b, l, dat });
    maak(g, { weg: true, van, tot }, `
      float x=abs(vU.x-.5)*2., rand=smoothstep(1.,.80,x)*smoothstep(0.,.07,vU.y)*smoothstep(1.,.93,vU.y);
      float d=texture2D(masker,vU).r-.5-(1.-rand)*.5;
      ${THEMA.sneeuw ? `{ // ijs: hard en blauw, met krassen en stuifsneeuw erover
        float ij=smoothstep(-.02,.06,d+.10), stuif=smoothstep(.42,.72,n1(vW.xz*vec2(.55,.9)+7.)*.6+n1(vW.xz*3.7)*.4); vec2 g_=(vec2(n1(vW.xz*2.1),n1(vW.zx*2.3+9.))-.5)*.035+(vec2(n1(vW.xz*19.),n1(vW.zx*17.))-.5)*.012; vec3 r_=weerspiegel(g_,k); float f_=(.18+.82*pow(schuin,2.6))*${SPIEGEL.sterk.toFixed(2)};
        vec3 kl_=mix(vec3(.30,.42,.53),r_,f_); kl_=mix(kl_,vec3(.80,.86,.93),stuif*.55); gl_FragColor=vec4(kl_,ij*(1.-stuif*.55)*.86*rand); if(gl_FragColor.a<.01) discard; return; }` : ""}
      float plas=smoothstep(0.,.03,d), nat=smoothstep(-.13,.0,d); if(nat<.004) discard;
      vec2 golf=rimpel(vW.xz,2.2)*.010*${SPIEGEL.rimpel.toFixed(2)}; vec3 r=weerspiegel(golf,k); float f=(.30+.70*pow(schuin,2.4))*${SPIEGEL.sterk.toFixed(2)};
      vec3 kleur=mix(vec3(.10,.09,.08),r,f); kleur=mix(vec3(.07,.06,.055),kleur,plas); float dek=mix(nat*.42,.97,plas);`, { masker: { value: masker } });
  }
  // Vijver: plat water. Hoe ondieper, hoe doorzichtiger.
  if (vijver) {
    const g = new THREE.PlaneGeometry(vijver.rx * 2.8, vijver.rz * 2.8, 60, 60).rotateX(-Math.PI / 2).rotateY(-vijver.hoek).translate(vijver.x, vijver.peil, vijver.z), a = g.attributes.position, d = new Float32Array(a.count); for (let i = 0; i < a.count; i++) d[i] = vijver.peil - yOp(a.getX(i), a.getZ(i)); g.setAttribute("diepte", new THREE.BufferAttribute(d, 1));
    maak(g, { p: V3(vijver.x, vijver.peil, vijver.z), n: V3(0, 1, 0) }, `if(vD<-.05) discard; ${THEMA.sneeuw ? `{ float wind=n1(vW.xz*vec2(.035,.10))*.55+n1(vW.xz*vec2(.12,.31)+5.)*.30+n1(vW.xz*1.3)*.15, sneeuw=smoothstep(.46,.60,wind+smoothstep(.9,.1,vD)*.22); vec2 g_=(vec2(n1(vW.xz*.7),n1(vW.zx*.8+9.))-.5)*.022+(vec2(n1(vW.xz*7.),n1(vW.zx*8.))-.5)*.010;
        float b1=abs(n1(vW.xz*.16+3.)-.5), b2=abs(n1(vW.zx*.23+17.)-.5), barst=smoothstep(.010,.002,min(b1,b2)); vec3 r_=weerspiegel(g_,k); float f_=(.16+.84*pow(schuin,2.6))*${SPIEGEL.sterk.toFixed(2)};
        vec3 kl_=mix(mix(vec3(.17,.27,.36),vec3(.30,.44,.54),n1(vW.xz*.09)),r_,f_); kl_=mix(kl_,vec3(.78,.87,.94),barst*.55); kl_=mix(kl_,mix(vec3(.62,.72,.86),vec3(.90,.92,.95),n1(vW.xz*.4)),sneeuw); float nv=smoothstep(${LUCHT.nevelVan.toFixed(1)},${LUCHT.nevelTot.toFixed(1)},ver); gl_FragColor=vec4(mix(kl_,nevelKleur(k),nv),smoothstep(-.05,.02,vD)); return; }` : ""}
      vec2 golf=(rimpel(vW.xz,.9)*.018+rimpel(vW.xz*vec2(1.,1.7),3.1)*.007)*(.35+.65*n1(vW.xz*.05+tijd*.05))*${SPIEGEL.rimpel.toFixed(2)}; vec3 r=weerspiegel(golf,k); float f=(.14+.86*pow(schuin,3.))*${SPIEGEL.sterk.toFixed(2)};
      vec3 kleur=mix(mix(vec3(.21,.19,.12),vec3(.07,.10,.07),smoothstep(0.,1.2,vD)),r,f); float dek=smoothstep(-.03,.16,vD)*mix(.72,.98,smoothstep(0.,.8,vD));`);
  }

  const N = V3(), P = V3(), C = V3(), D = V3(), Z = V3(), q4 = new THREE.Vector4(), vl = new THREE.Plane(), maat = new THREE.Vector2(), voor = V3(); let nu = null;
  // Elke beeldje: kies de dichtste spiegel, zet de gespiegelde camera juist en teken
  return { nat(s, x) { for (const p of plasK) if (s > p.van + 3 && s < p.tot - 3 && Math.abs(x) < .88) return p.dat[(Math.round((s - p.van) * 6) * p.b + klem(Math.floor((x + 1) / 2 * p.b), 0, p.b - 1)) * 4] > 130; return false; },
    mag: true, get actief() { return nu; }, teken(renderer, cam, s, t, dt) {
    deel.tijd.value = t; cam.updateMatrixWorld(); C.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(voor);
    let beste = null, bd = SPIEGEL.ver;
    if (spiegelAan && this.mag) for (const w of water) {
      let d; if (w.vlak.weg) { if (s < w.vlak.van - SPIEGEL.ver || s > w.vlak.tot + 6) continue; const i = klem(Math.round(s), w.vlak.van, w.vlak.tot), q = route.punten[i]; d = Math.max(0, w.vlak.van - s); w.p = q.p; w.n = q.n; }
      else { w.p = w.vlak.p; w.n = w.vlak.n; d = C.distanceTo(w.p) - vijver.rx; if (D.copy(w.p).sub(C).dot(voor) < -vijver.rx) continue; d = Math.max(0, d); }
      if (d < bd) { bd = d; beste = w; }
    }
    if (nu && nu !== beste) nu.aan.value = 0; nu = beste; if (!beste) return;
    beste.aan.value = Math.min(1, beste.aan.value + dt * 3, (SPIEGEL.ver - bd) / 40);
    N.copy(beste.n); P.copy(beste.p); if (D.copy(C).sub(P).dot(N) <= .05) return;
    renderer.getDrawingBufferSize(maat); const b = Math.max(2, Math.round(maat.x * SPIEGEL.fijn)), h = Math.max(2, Math.round(maat.y * SPIEGEL.fijn)); if (beeld.width !== b || beeld.height !== h) beeld.setSize(b, h);
    // Camera spiegelen in het vlak
    kijk.position.copy(C).addScaledVector(N, -2 * D.dot(N)); Z.copy(voor).reflect(N); kijk.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(N); kijk.lookAt(Z.add(kijk.position)); kijk.near = cam.near; kijk.far = cam.far; kijk.projectionMatrix.copy(cam.projectionMatrix); kijk.updateMatrixWorld();
    matrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(kijk.projectionMatrix).multiply(kijk.matrixWorldInverse);
    // Alles onder het wateroppervlak wegknippen (schuin voorvlak, methode van Eric Lengyel)
    vl.setFromNormalAndCoplanarPoint(N, D.copy(P).addScaledVector(N, beste.vlak.weg ? .05 : .02)).applyMatrix4(kijk.matrixWorldInverse); q4.set(vl.normal.x, vl.normal.y, vl.normal.z, vl.constant);
    const e = kijk.projectionMatrix.elements, qx = (Math.sign(q4.x) + e[8]) / e[0], qy = (Math.sign(q4.y) + e[9]) / e[5], qw = (1 + e[10]) / e[14], sc = 2 / (q4.x * qx + q4.y * qy - q4.z + q4.w * qw);
    e[2] = q4.x * sc; e[6] = q4.y * sc; e[10] = q4.z * sc + 1; e[14] = q4.w * sc; kijk.projectionMatrixInverse.copy(kijk.projectionMatrix).invert();
    for (const w of water) w.m.visible = false; const sa = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(beeld); renderer.clear(); renderer.render(scene, kijk); renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = sa; for (const w of water) w.m.visible = true;
  } };
}
