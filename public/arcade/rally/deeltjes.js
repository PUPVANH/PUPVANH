// ============================================================
//  DEELTJES
//    zweef    stofjes en pollen die oplichten in de zon
//    blad     vallende blaadjes, enkel waar bos staat
//    spat     druppels uit de plassen en steentjes op het grind
//  Zweef en blad draaien volledig op de grafische kaart: één wolk die
//  rond de camera meereist en aan de andere kant weer binnenkomt.
// ============================================================

const _gsm = matchMedia("(pointer: coarse)").matches;
const DEELTJES = { zweef: _gsm ? 260 : 700, blad: _gsm ? 120 : 300, spat: 520, wind: [.9, 0, .5] };
let deeltjesAan = true; try { deeltjesAan = localStorage.getItem("maptest-deeltjes") !== "uit"; } catch (e) {}

function maakDeeltjes(scene, zonkaart, ZON) {
  const r = reeksKans(1234), deel = { t: { value: 0 }, oog: { value: V3() }, zonK: { value: zonkaart.beeld }, zonP: { value: zonkaart.plaats }, hoog: { value: 800 }, zon: { value: ZON } }, wind = DEELTJES.wind.map(x => x.toFixed(2)).join(","), groep = new THREE.Group(); scene.add(groep);
  const los = (n, mat, geo, cls) => { const m = new cls(geo, mat); m.frustumCulled = false; m.renderOrder = 3; groep.add(m); return m; };
  const KAART = "uniform sampler2D zonK; uniform vec4 zonP; uniform vec3 oog,zon; uniform float t,hoog; vec4 kaart(vec3 p){ return texture2D(zonK,(p.xz-zonP.xy)*zonP.zw); }";

  if (THEMA.sneeuw) { // vallende vlokken
    const n = SNEEUW.vlokken, a = new Float32Array(n * 3).map(() => r()), z = new Float32Array(n).map(() => r()), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("z", new THREE.BufferAttribute(z, 1));
    los(n, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: deel,
      vertexShader: `attribute float z; varying float a; varying vec3 k_; ${KAART} void main(){ vec3 B=vec3(46.,18.,46.), p=position*B+vec3(1.6,-1.5,.9)*t*(.7+.6*z)+vec3(sin(t*.9+z*40.),0.,cos(t*.8+z*50.))*.6; p=mod(p-oog,B)-B*.5+oog+vec3(0.,5.,0.);
        vec4 q=viewMatrix*vec4(p,1.); float ver=length(q.xyz); vec3 k=normalize(p-oog); a=smoothstep(.8,3.,ver)*smoothstep(23.,14.,ver)*.85; k_=mix(vec3(.72,.80,.92),vec3(1.,.93,.80),pow(max(dot(k,zon),0.),3.)*.9+.25*kaart(p).g); gl_Position=projectionMatrix*q; gl_PointSize=clamp(hoog*(.013+.022*z)/ver*1.5,1.6,20.); }`,
      fragmentShader: "varying float a; varying vec3 k_; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(k_,a*smoothstep(1.,.35,d)); }" }), g, THREE.Points); } else { const n = DEELTJES.zweef, a = new Float32Array(n * 3), z = new Float32Array(n), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { a[i * 3] = r(); a[i * 3 + 1] = r(); a[i * 3 + 2] = r(); z[i] = r(); } g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("z", new THREE.BufferAttribute(z, 1));
    los(n, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: deel,
      vertexShader: `attribute float z; varying float a; ${KAART} void main(){ vec3 B=vec3(44.,13.,44.), p=position*B+vec3(${wind})*t*(.4+z)+vec3(sin(t*.7+z*40.),sin(t*.5+z*70.),cos(t*.6+z*50.))*.5; p=mod(p-oog,B)-B*.5+oog+vec3(0.,3.,0.);
        vec4 q=viewMatrix*vec4(p,1.); float ver=length(q.xyz); vec3 k=normalize(p-oog); a=(.05+.95*pow(max(dot(k,zon),0.),5.))*(.4+.6*sin(t*2.+z*90.))*smoothstep(1.,3.5,ver)*smoothstep(22.,12.,ver)*mix(.25,1.,kaart(p).g); a=max(a,0.); gl_Position=projectionMatrix*q; gl_PointSize=min(9.,hoog*(.012+.022*z)/ver*1.6); }`,
      fragmentShader: "varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.86,.58)*a*smoothstep(1.,.1,d)*.75,1.); }" }), g, THREE.Points); }

  if (!THEMA.sneeuw) { const n = DEELTJES.blad, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4), s = .075; g.setAttribute("position", new THREE.Float32BufferAttribute([-s, 0, 0, 0, .012, -s * .55, 0, .012, s * .55, s, 0, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); for (let i = 0; i < a.length; i++) a[i] = r(); g.setAttribute("z", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    los(n, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: deel,
      vertexShader: `attribute vec4 z; varying vec3 k; ${KAART} void main(){ vec3 B=vec3(48.,13.,48.), p=z.xyz*B+vec3(${wind})*t*.8-vec3(0.,t*(.7+.6*z.w),0.); p.x+=sin(t*1.3+z.w*60.)*.8; p.z+=cos(t*1.1+z.w*80.)*.8; p=mod(p-oog,B)-B*.5+oog+vec3(0.,3.,0.);
        vec4 c=kaart(p); float dicht=smoothstep(.02,.25,max(c.r,kaart(p+vec3(7.,0.,0.)).r)); float h=t*(2.+3.*z.w)+z.w*50., q=t*1.7+z.x*50.; vec3 v=position*(.8+z.w)*dicht; v=vec3(v.x,v.y*cos(h)-v.z*sin(h),v.y*sin(h)+v.z*cos(h)); v=vec3(v.x*cos(q)-v.z*sin(q),v.y,v.x*sin(q)+v.z*cos(q));
        vec3 kijk=normalize(p-oog); k=mix(mix(vec3(.62,.42,.14),vec3(.50,.52,.20),z.y),vec3(.60,.28,.10),step(.75,z.x))*(.55+.35*c.g+.6*pow(max(dot(kijk,zon),0.),3.)); gl_Position=projectionMatrix*viewMatrix*vec4(p+v,1.); }`,
      fragmentShader: "varying vec3 k; void main(){ gl_FragColor=vec4(k,1.); }" }), g, THREE.Mesh); }

  const N = DEELTJES.spat, P = new Float32Array(N * 3), C = new Float32Array(N * 4), M = new Float32Array(N), vs = Array.from({ length: N }, () => ({ v: V3(), l: 0 })), g = new THREE.BufferGeometry(), kl = new THREE.Color(); let nu = 0, leeft = 0;
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("kl", new THREE.BufferAttribute(C, 4)); g.setAttribute("maat", new THREE.BufferAttribute(M, 1));
  los(N, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: deel, vertexShader: "attribute vec4 kl; attribute float maat; uniform float hoog; varying vec4 k; void main(){ k=kl; vec4 q=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(26.,hoog*maat/max(.5,-q.z)); }", fragmentShader: "varying vec4 k; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.) discard; gl_FragColor=vec4(k.rgb*(1.15-.5*length(q-vec2(-.12,-.15))*2.),k.a*smoothstep(1.,.55,d)); }" }), g, THREE.Points);
  return {
    // Eén druppel of steentje wegschieten
    spat(p, v, kleur, maat = .03, alfa = .8) { if (!deeltjesAan) return; const i = nu++ % N, o = vs[i]; o.v.copy(v); o.l = .5 + Math.random() * .5; o.a = alfa; o.y = p.y - .04; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; kl.set(kleur).getRGB(kl, THREE.SRGBColorSpace); C[i * 4] = kl.r; C[i * 4 + 1] = kl.g; C[i * 4 + 2] = kl.b; C[i * 4 + 3] = alfa; M[i] = maat; leeft = 1.2; },
    bij(t, dt, oog, hoog) {
      groep.visible = deeltjesAan; if (!deeltjesAan) return; deel.t.value = t; deel.oog.value.copy(oog); deel.hoog.value = hoog; if (leeft <= 0) return; leeft -= dt;
      for (let i = 0; i < N; i++) { const o = vs[i]; if (o.l <= 0) continue; o.l -= dt; o.v.y -= 11 * dt; P[i * 3] += o.v.x * dt; P[i * 3 + 1] += o.v.y * dt; P[i * 3 + 2] += o.v.z * dt; if (o.l <= 0 || P[i * 3 + 1] < o.y - .6) { o.l = 0; C[i * 4 + 3] = 0; } else C[i * 4 + 3] = o.a * Math.min(1, o.l * 3); }
      for (const n of ["position", "kl", "maat"]) g.attributes[n].needsUpdate = true;
    },
  };
}
