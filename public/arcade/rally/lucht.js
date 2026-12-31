// ============================================================
//  DE LUCHT: volledig zelf berekend, geen foto
//  Een programma volgde per beeldpuntje het licht door de atmosfeer en door
//  wolken op 1500 meter hoogte. Aan de horizon liggen heuvels op 3 tot 9 km.
//  lucht/lucht.webp   wat je ziet
//  lucht/licht.json   dezelfde lucht, klein, maar met de echte lichtsterkte (HDR).
//                     Die verlicht de wereld en spiegelt in de lak.
// ============================================================

const LUCHT = {};           // de waarden staan in thema.js, per proef
const ZONKANT = Math.atan2(.5, -.55), graad = Math.PI / 180;
const zonRichting = h => new THREE.Vector3(Math.cos(ZONKANT) * Math.cos(h * graad), Math.sin(h * graad), Math.sin(ZONKANT) * Math.cos(h * graad));

const _hdri = {};
function laadHdri(naam = THEMA.map) {                       // elke lucht wordt maar één keer geladen
  return _hdri[naam] ||= (async () => {
    const map = (window.MAP || "") + naam, [foto, r] = await Promise.all([new THREE.TextureLoader().loadAsync(map + "lucht.webp"), fetch(map + "licht.json").then(x => x.json())]);
    foto.colorSpace = THREE.NoColorSpace; foto.wrapS = THREE.RepeatWrapping; foto.generateMipmaps = false; foto.minFilter = THREE.LinearFilter;
    // Lichtsterkte uitpakken: rood, groen en blauw, maal een macht van twee
    const b = Uint8Array.from(atob(r.data), c => c.charCodeAt(0)), d = new Uint16Array(b.length), half = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < b.length; i += 4) { const m = 2 ** (b[i + 3] - 128) / 255 * LUCHT.licht; for (let k = 0; k < 3; k++) d[i + k] = half(b[i + k] * m); d[i + 3] = half(1); }
    const licht = new THREE.DataTexture(d, r.b, r.h, THREE.RGBAFormat, THREE.HalfFloatType); licht.mapping = THREE.EquirectangularReflectionMapping; licht.minFilter = licht.magFilter = THREE.LinearFilter; licht.wrapS = THREE.RepeatWrapping; licht.colorSpace = THREE.LinearSRGBColorSpace; licht.needsUpdate = true;
    return { foto, licht };
  })().catch(e => { delete _hdri[naam]; throw e; });
}

// Nevel die van kleur verandert: goud naar de zon toe, blauwgrijs ervan weg. Geldt voor alles in de wereld.
const _kl = k => { const c = new THREE.Color(k).getRGB({}, THREE.SRGBColorSpace); return `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`; };
const _z4 = (() => { const z = zonRichting(4); return `vec3(${z.x.toFixed(4)},${z.y.toFixed(4)},${z.z.toFixed(4)})`; })();
const nevelGLSL = (l = LUCHT, naam = "nevelKleur") => `vec3 ${naam}(vec3 d){ float z=max(dot(normalize(d),${_z4}),0.); return mix(${_kl(l.nevel)},${_kl(l.nevelZon)},clamp(pow(z,7.)*.95+pow(z,2.)*.12,0.,1.)); }`;
const _T = Object.values(THEMAS).map(q => q.lucht);          // de nevel in de gewone materialen kent beide proeven en herkent ze aan fogNear
{ const S = THREE.ShaderChunk;
  S.fog_pars_vertex = S.fog_pars_vertex.replace("varying float vFogDepth;", "varying float vFogDepth; varying vec3 vFogR;");
  S.fog_vertex = S.fog_vertex.replace("vFogDepth = - mvPosition.z;", "vFogDepth = length( mvPosition.xyz ); vFogR = transpose( mat3( viewMatrix ) ) * mvPosition.xyz;");
  S.fog_pars_fragment = S.fog_pars_fragment.replace("varying float vFogDepth;", "varying float vFogDepth; varying vec3 vFogR;\n" + _T.map((l, i) => nevelGLSL(l, "nevel_" + i)).join("\n"));
  S.fog_fragment = S.fog_fragment.replace("mix( gl_FragColor.rgb, fogColor, fogFactor )", "mix( gl_FragColor.rgb, abs( fogNear - " + _T[0].nevelVan + ". ) < 1. ? nevel_0( vFogR ) : nevel_1( vFogR ), fogFactor )"); }

// De koepel met de lucht. Onderaan loopt ze over in de nevel, zodat land en lucht op elkaar aansluiten.
function maakLuchtkoepel(foto) {
  return new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { foto: { value: foto } },
    vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }",
    fragmentShader: `varying vec3 d; uniform sampler2D foto; ${nevelGLSL()}
      void main(){ vec3 n=normalize(d); float h=asin(clamp(n.y,-1.,1.))*57.29578; vec2 u=vec2(atan(n.z,n.x)/6.2831853+.5,(max(h,-7.8)+8.)/98.);
        vec3 k=textureLod(foto,u,0.).rgb; k=mix(k,nevelKleur(n),smoothstep(1.,-.5,h)*.9);
        k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; gl_FragColor=vec4(k,1.); }` }));      // beetje korrel tegen streepjes in de blauwe lucht
}
