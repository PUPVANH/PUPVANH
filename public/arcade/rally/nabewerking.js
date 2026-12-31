// ============================================================
//  NABEWERKING: bewerkt het beeld nadat de wereld getekend is
//    1. lichtstralen (volumetric light): we lopen vanaf je oog door de lucht en
//       kijken bij elke stap in de schaduwkaart of daar zon valt. Zo krijg je
//       banen licht tussen de bomen.
//    2. bewegingsonscherpte (motion blur): elk puntje weet waar het een beeld
//       geleden stond en wordt in die richting uitgesmeerd. De auto blijft scherp.
//    3. kleur (color grade): contrast, warmte en verzadiging, zoals bij film.
// ============================================================

const NA = {
  stralen: .62,           // sterkte van de lichtstralen
  stralenVer: 78,         // tot hoeveel meter we rekenen
  onscherp: .34,          // bewegingsonscherpte: 0 = niets, 1 = heel veel
};
// Kleurlooks: s = contrast, kleur = verzadiging, donker/licht = tint in de schaduwen en in de lichte delen, hoek = donkere randen
const LOOKS = {
  uit:   { naam: "uit",   naamEN: "off" },
  avond: { naam: "avond", naamEN: "evening", s: .20, kleur: 1.05, donker: [.006, .000, .016], licht: [1.045, 1.0, .93], hoek: .22 },
  film:  { naam: "film",  naamEN: "film",    s: .48, kleur: .90,  donker: [-.006, .010, .022], licht: [1.05, 1.005, .92], hoek: .32 },
  fris:  { naam: "fris",  naamEN: "crisp",   s: .22, kleur: 1.14, donker: [.0, .004, .012], licht: [.99, 1.005, 1.02], hoek: .10 },
};
let stralenAan = true, onscherpAan = true, look = "avond";
try { stralenAan = localStorage.getItem("maptest-stralen") !== "uit"; onscherpAan = localStorage.getItem("maptest-onscherp") !== "uit"; const l = localStorage.getItem("maptest-look"); if (l in LOOKS) look = l; } catch (e) {}

function maakNabewerking(renderer) {
  const gsm = matchMedia("(pointer: coarse)").matches, doel = (o = {}) => { const d = new THREE.WebGLRenderTarget(4, 4, o); d.texture.generateMipmaps = false; return d; };
  const beeld = doel({ samples: gsm ? 2 : 4 }); beeld.texture.colorSpace = THREE.SRGBColorSpace; beeld.texture.internalFormat = "RGBA8"; beeld.isXRRenderTarget = true; beeld.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const straal = doel({ depthBuffer: false }), cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); vlak.frustumCulled = false;
  const u = { beeld: { value: beeld.texture }, diepte: { value: beeld.depthTexture }, straal: { value: straal.texture }, terug: { value: new THREE.Matrix4() }, vorig: { value: new THREE.Matrix4() }, autoIn: { value: new THREE.Matrix4() }, autoOud: { value: new THREE.Matrix4() }, oog: { value: V3() }, zon: { value: V3() }, kaart: { value: null }, kaartM: { value: new THREE.Matrix4() },
    nv: { value: new THREE.Vector2() }, veeg: { value: 0 }, metAuto: { value: 0 }, metStraal: { value: 0 }, s: { value: 0 }, kleur: { value: 1 }, donker: { value: V3() }, licht: { value: V3(1, 1, 1) }, hoek: { value: 0 }, px: { value: new THREE.Vector2() }, t: { value: 0 }, straalKl: { value: V3() } };
  const KOP = `varying vec2 uv_; uniform sampler2D beeld,diepte,straal,kaart; uniform mat4 terug,vorig,autoIn,autoOud,kaartM; uniform vec3 oog,zon; uniform vec2 nv,px; uniform float t; vec3 plek(vec2 uv,float d){ vec4 p=terug*vec4(vec3(uv,d)*2.-1.,1.); return p.xyz/p.w; } float korrel(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
  const maak = f => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: "varying vec2 uv_; void main(){ uv_=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: KOP + f });
  const mStraal = maak(`
    #include <packing>
    void main(){ vec3 p=plek(uv_,texture2D(diepte,uv_).r)-oog; float ver=length(p); vec3 k=p/ver; float L=min(ver,${NA.stralenVer.toFixed(1)}), st=L/${gsm ? "12." : "26."}, som=0., x=korrel(gl_FragCoord.xy);
      for(int i=0;i<${gsm ? 12 : 26};i++){ float a=(float(i)+x)*st; vec3 q=oog+k*a; vec4 c=kaartM*vec4(q,1.); c.xyz/=c.w; vec2 e=abs(c.xy-.5)*2.; float rand=smoothstep(.86,1.,max(e.x,e.y)), z=step(c.z-.0012,unpackRGBAToDepth(texture2D(kaart,c.xy))); z=mix(z,.55,rand); som+=z*exp(-a*.012)*(.55+.45*exp(-max(q.y-oog.y+2.,0.)*.12)); }
      float mu=dot(k,zon), g=.72, fase=.10+.52*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.32; gl_FragColor=vec4(1.-exp(-som*st*fase*.0145*${NA.stralen.toFixed(2)}),0.,0.,1.); }`);
  const mEind = maak(`uniform float veeg,metAuto,metStraal,s,kleur,hoek; uniform vec3 donker,licht,straalKl;
    float lin(float d){ return nv.x*nv.y/(nv.y-d*(nv.y-nv.x)); }
    void main(){ vec2 uv=uv_; float d=texture2D(diepte,uv).r; vec3 k=texture2D(beeld,uv).rgb;
      if(veeg>0.){ vec3 p=plek(uv,d), a=(autoIn*vec4(p,1.)).xyz; vec4 q=vec4(p,1.); bool inAuto=metAuto>.5&&abs(a.x)<1.15&&a.y>.05&&a.y<1.9&&abs(a.z)<2.4; if(inAuto) q=autoOud*vec4(a,1.); q=vorig*q; vec2 v=(uv-(q.xy/q.w*.5+.5))*veeg; float l=length(v); v*=min(1.,.045/max(l,1e-5));
        if(l>px.x*.6){ float z=lin(d)*.82, n=1., x=korrel(gl_FragCoord.xy)-.5; for(int i=0;i<${gsm ? 7 : 12};i++){ vec2 w=clamp(uv+v*((float(i)+.5+x)/${gsm ? "7." : "12."}-.5),px,1.-px); float g=step(z,lin(texture2D(diepte,w).r)); k+=texture2D(beeld,w).rgb*g; n+=g; } k/=n; } }
      if(metStraal>.5){ float b=0.; for(int i=-1;i<2;i++) for(int j=-1;j<2;j++) b+=texture2D(straal,uv+vec2(float(i),float(j))*px*2.6).r; k=1.-(1.-k)*(1.-b/9.*straalKl); }
      k=mix(k,k*k*(3.-2.*k),s); float l=dot(k,vec3(.2126,.7152,.0722)); k=l+(k-l)*kleur; k+=donker*(1.-l)*(1.-l); k*=mix(vec3(1.),licht,smoothstep(.15,.9,l)); vec2 h=(uv-.5)*vec2(1.,.85); k*=1.-hoek*smoothstep(.18,.62,dot(h,h)*1.6);
      k+=(korrel(gl_FragCoord.xy+fract(t)*61.)-.5)/255.; gl_FragColor=vec4(k,1.); }`);
  const maat = new THREE.Vector2(), VP = new THREE.Matrix4(), oudOog = V3(), oudAuto = new THREE.Matrix4(); let vers = false;
  const pas = (m, naar) => { vlak.material = m; renderer.setRenderTarget(naar); renderer.render(vlak, cam2); };
  return { mag: true, get aan() { return this.mag && (stralenAan || onscherpAan || look !== "uit"); }, teken(wereld, cam, groep, dt, beweegt) {
    if (!this.aan) { vers = false; renderer.setRenderTarget(null); return renderer.render(wereld.scene, cam); }
    renderer.getDrawingBufferSize(maat); if (beeld.width !== maat.x || beeld.height !== maat.y) { beeld.setSize(maat.x, maat.y); straal.setSize(Math.ceil(maat.x / 2), Math.ceil(maat.y / 2)); }
    renderer.setRenderTarget(beeld); renderer.render(wereld.scene, cam);
    VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.terug.value.copy(VP).invert(); u.oog.value.setFromMatrixPosition(cam.matrixWorld); u.nv.value.set(cam.near, cam.far); u.px.value.set(1 / maat.x, 1 / maat.y); u.t.value += dt;
    const sprong = !vers || oudOog.distanceTo(u.oog.value) > 6; u.veeg.value = onscherpAan && beweegt && !sprong && dt > 0 ? NA.onscherp * Math.min(1.5, 1 / 60 / dt) : 0;     // even sterk bij 60 en 144 beelden per seconde
    u.metAuto.value = groep && groep.visible ? 1 : 0; if (groep) { u.autoIn.value.copy(groep.matrixWorld).invert(); u.autoOud.value.copy(oudAuto); }
    const zk = wereld.zon.castShadow && wereld.zon.shadow.map; u.metStraal.value = stralenAan && zk ? 1 : 0; const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    if (u.metStraal.value) { u.kaart.value = zk.texture; u.kaartM.value.copy(wereld.zon.shadow.matrix); u.zon.value.copy(wereld.zon.kant).normalize(); pas(mStraal, straal); }
    u.straalKl.value.set(...THEMA.straalKleur).multiplyScalar(THEMA.stralen); const L = LOOKS[look]; u.s.value = L.s || 0; u.kleur.value = L.kleur || 1; u.donker.value.set(...(L.donker || [0, 0, 0])); u.licht.value.set(...(L.licht || [1, 1, 1])); u.hoek.value = L.hoek || 0;
    pas(mEind, null); renderer.shadowMap.autoUpdate = au;
    u.vorig.value.copy(VP); oudOog.copy(u.oog.value); if (groep) oudAuto.copy(groep.matrixWorld); vers = true;
  } };
}
