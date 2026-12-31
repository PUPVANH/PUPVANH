// ============================================================
//  ZACHTE SCHADUWEN
//  In het echt is een schaduw scherp vlak bij het voorwerp en wazig
//  verderaf, omdat de zon geen puntje is maar een schijf. Dat doen we na:
//    1. zoek wat er tussen dit punt en de zon staat, en hoe ver dat is
//    2. hoe verder, hoe breder we de rand van de schaduw uitsmeren
//  Verder dan de schaduwkaart reikt, nemen we schaduwen die vooraf
//  berekend zijn (maakZonkaart). Die kosten tijdens het rijden bijna niets.
// ============================================================

const SCHADUW = {
  zacht: .035,            // hoe snel de rand wazig wordt met de afstand (0.01 = scherp, 0.08 = heel wazig)
  breedst: 1.6,           // breedste rand, in meter
  kaart: 2048,            // fijnheid van de schaduwkaart
  breed: 62, hoog: 46, diep: 330,   // gebied rond de auto met echte schaduwen, in meter
};
let zachtAan = true; try { zachtAan = localStorage.getItem("maptest-zacht") !== "uit"; } catch (e) {}
const STALEN = matchMedia("(pointer: coarse)").matches ? [7, 10] : [12, 20];    // gsm krijgt minder meetpunten

const SCHADUWRAND = `float schaduwRand(vec4 k){ vec2 e=abs(k.xy/k.w-.5)*2.; return smoothstep(.80,.98,max(e.x,e.y)); }`;
{ const S = THREE.ShaderChunk, t = S.shadowmap_pars_fragment, a = t.indexOf("float getShadow("), b = t.indexOf("vec2 cubeToUV(", a);
  const f = x => x.toFixed(5);
  S.shadowmap_pars_fragment = t.slice(0, a) + `${SCHADUWRAND}
  vec2 schijf(int i,float n,float hoek){ float r=sqrt((float(i)+.5)/n), h=float(i)*2.399963+hoek; return vec2(cos(h),sin(h))*r; }
  float getShadow( sampler2D kaart, vec2 maat, float bias, float straal, vec4 k ){
    vec3 c=k.xyz/k.w, dx=dFdx(c), dy=dFdy(c); float rand=schaduwRand(k);
    if(rand>=1.||c.z>1.) return 1.;
    float z=c.z+bias;
    if(straal<.5) return mix(texture2DCompare(kaart,c.xy,z),1.,rand);
    float det=dx.x*dy.y-dx.y*dy.x; vec2 h=abs(det)>1e-14?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det:vec2(0.); h=clamp(h,-1.6,1.6);   // helling van de grond, anders werpt die schaduw op zichzelf
    vec2 m=vec2(${f(.5 / SCHADUW.breed)},${f(.5 / SCHADUW.hoog)});
    float ruis=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), som=0., n=0.;
    for(int i=0;i<${STALEN[0]};i++){ vec2 o=schijf(i,${f(STALEN[0])},ruis)*m*${f(SCHADUW.breedst)}; float d=unpackRGBAToDepth(texture2D(kaart,c.xy+o)), v=z+dot(h,o)-d; if(v>0.){ som+=v; n+=1.; } }
    if(n<.5) return 1.;
    float r=clamp(som/n*${f(SCHADUW.diep * SCHADUW.zacht)},.05,${f(SCHADUW.breedst)}), licht=0.;
    for(int i=0;i<${STALEN[1]};i++){ vec2 o=schijf(i,${f(STALEN[1])},ruis)*m*r; licht+=texture2DCompare(kaart,c.xy+o,z+dot(h,o)); }
    return mix(licht/${f(STALEN[1])},1.,rand);
  }
  ` + t.slice(b); }

// Schuift het schaduwlicht mee met de auto, in stapjes van één puntje op de kaart. Anders trillen de randen.
const _sr = [0, 1, 2].map(() => new THREE.Vector3());
function volgSchaduw(zon, p) {
  const [z, x, y] = _sr, sx = 2 * SCHADUW.breed / SCHADUW.kaart, sy = 2 * SCHADUW.hoog / SCHADUW.kaart, t = zon.target.position;
  z.copy(zon.kant).normalize(); x.set(0, 1, 0).cross(z).normalize(); y.crossVectors(z, x);
  const a = Math.round(p.dot(x) / sx) * sx, b = Math.round(p.dot(y) / sy) * sy, c = p.dot(z);
  t.copy(x).multiplyScalar(a).addScaledVector(y, b).addScaledVector(z, c); zon.position.copy(t).add(zon.kant);
}

// Vooraf berekend, voor het hele landschap: rood = waar bos staat, groen = hoeveel zon er valt.
// We lopen van de zon weg en onthouden hoe hoog de schaduw nog hangt.
function maakZonkaart(doos, rand, zon, grond, bomen) {
  const C = 2.6, x0 = doos.min.x - rand, z0 = doos.min.z - rand, b = Math.ceil((doos.max.x - doos.min.x + 2 * rand) / C), d = Math.ceil((doos.max.z - doos.min.z + 2 * rand) / C);
  const y = new Float32Array(b * d), top = new Float32Array(b * d), bos = new Float32Array(b * d), S = new Float32Array(b * d), uit = new Uint8Array(b * d * 4);
  for (let j = 0; j < d; j++) for (let i = 0; i < b; i++) y[j * b + i] = top[j * b + i] = grond(x0 + (i + .5) * C, z0 + (j + .5) * C);
  for (const p of bomen) { const n = Math.ceil((p.r + 3) / C), ci = Math.floor((p.x - x0) / C), cj = Math.floor((p.z - z0) / C);
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) if (i >= 0 && j >= 0 && i < b && j < d) { const k = j * b + i, a = Math.hypot(x0 + (i + .5) * C - p.x, z0 + (j + .5) * C - p.z); if (a < p.r) top[k] = Math.max(top[k], p.y + p.h * (1 - .35 * a / p.r)); if (p.bos) bos[k] = Math.max(bos[k], 1 - klem((a - p.r * .6) / (p.r * .4 + 3), 0, 1)); } }
  const vx = Math.sign(zon.x), dz = zon.z / Math.abs(zon.x), val = C * Math.hypot(1, dz) * zon.y / Math.hypot(zon.x, zon.z);
  for (let n = 1; n < b; n++) { const i = vx < 0 ? n : b - 1 - n, v = i + vx;
    for (let j = 0; j < d; j++) { const q = klem(j + dz, 0, d - 1.001), a = Math.floor(q), f = q - a, k = a * b + v, l = k + b, h = m => Math.max(top[m], S[m] || -99); S[j * b + i] = h(k) * (1 - f) + h(l) * f - val; } }
  for (let k = 0; k < b * d; k++) { uit[k * 4] = bos[k] * 255; uit[k * 4 + 1] = 255 * (1 - klem((S[k] - y[k] + .3) / 2.2, 0, 1)); uit[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(uit, b, d); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { beeld: t, plaats: new THREE.Vector4(x0, z0, 1 / (b * C), 1 / (d * C)) };
}
// Stukje shader: hoeveel zon valt hier volgens de kaart, buiten het bereik van de echte schaduwen?
const ZONVER = `#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    float ver_zon=schaduwRand(vDirectionalShadowCoord[0]);
  #else
    float ver_zon=1.;
  #endif
  float zonK_=mix(1.,texture2D(zonK,(vW.xz-zonP.xy)*zonP.zw).g,ver_zon); reflectedLight.directDiffuse*=zonK_; reflectedLight.directSpecular*=zonK_;`;
