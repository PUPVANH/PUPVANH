// ============================================================
//  HET PUBLIEK: supporters, spandoeken en vlaggen
//  De mensen bewegen op de grafische kaart: juichen, klappen, filmen.
//  Teksten voor de spandoeken mag je hieronder zelf aanpassen.
// ============================================================

const SPANDOEKEN = [
  { regels: ["CHARLES TSJOEN", "JASPER VERMEULEN"], achter: "#ffffff", kleur: "#15307a", rand: "#e0190f" },
  { regels: ["ALLEZ CHARLES!"], achter: "#15307a", kleur: "#ffffff", rand: "#e0190f" },
  { regels: ["KOMAAN JASPER!"], achter: "#e0190f", kleur: "#ffffff", rand: "#15307a" },
  { regels: ["TSJOEN – VERMEULEN"], achter: "#ffffff", kleur: "#e0190f", rand: "#15307a" },
  { regels: ["CHARLES & JASPER", "VOL GAS!"], achter: "#ffffff", kleur: "#1577b8", rand: "#15307a" },
];
const JASSEN = ["#1f3f8f", "#24508f", "#2b6f9e", "#c22a20", "#e8e6df", "#d9a625", "#2b3036", "#4f6640", "#b8602c", "#6d3b52", "#8c8f94", "#17324d"];

// Eén mens als vorm. zone: 0 schoen, 1 broek, 2 jas, 3 huid, 4 haar of pet, 5 klep van de pet, 6 gsm. arm: -1 links, 1 rechts
function maakMens(houding) {
  const P = [], N = [], Z = [], q = new THREE.Quaternion(), O = V3(0, 1, 0);
  const voeg = (g, zone, arm = 0) => { g = g.index ? g.toNonIndexed() : g; const a = g.attributes; for (let i = 0; i < a.position.count; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); Z.push(zone, arm); } };
  const buis = (a, b, r1, r2, zone, arm, n = 6) => { a = V3(...a); b = V3(...b); const l = a.distanceTo(b), m = a.clone().add(b).multiplyScalar(.5), g = new THREE.CylinderGeometry(r2, r1, l, n, 1, true); q.setFromUnitVectors(O, b.clone().sub(a).normalize()); voeg(g.applyQuaternion(q).translate(m.x, m.y, m.z), zone, arm); };
  const bol = (x, y, z, a, b, c, zone, arm, s = 7, t = 5) => voeg(new THREE.SphereGeometry(1, s, t).scale(a, b, c).translate(x, y, z), zone, arm);
  for (const k of [-1, 1]) { bol(k * .10, .05, .045, .055, .05, .135, 0); buis([k * .10, .07, 0], [k * .095, .46, .015], .055, .068, 1); buis([k * .095, .46, .015], [k * .085, .88, 0], .070, .092, 1); }
  bol(0, .90, 0, .165, .11, .115, 1); { const g = new THREE.LatheGeometry([[.150, .84], [.172, .90], [.168, 1.06], [.196, 1.28], [.190, 1.38], [.120, 1.455], [.058, 1.49]].map(p => new THREE.Vector2(...p)), 10).scale(1, 1, .66); g.computeVertexNormals(); voeg(g, 2); }
  buis([0, 1.45, 0], [0, 1.56, .012], .052, .048, 3); bol(0, 1.645, .014, .078, .108, .092, 3, 0, 9, 7); bol(0, 1.64, .104, .014, .022, .016, 3, 0, 5, 4);
  bol(0, 1.683, -.012, .086, .088, .098, 4, 0, 9, 6); voeg(new THREE.CylinderGeometry(.078, .078, .012, 9, 1, false, -1.3, 2.6).scale(1, 1, 1.25).translate(0, 1.708, .058), 5);
  // Armen: schouder, elleboog, hand
  const A = { start: [[.215, 1.36, 0], [.26, 1.16, .20], [.05, 1.22, .46]], juich: [[.245, 1.36, 0], [.36, 1.58, .04], [.33, 1.86, .06]], klap: [[.215, 1.36, 0], [.27, 1.14, .08], [.045, 1.20, .29]], film: [[.215, 1.36, 0], [.27, 1.22, .16], [.06, 1.55, .30]], vuist: [[.225, 1.36, 0], [.30, 1.12, .03], [.20, .95, .16]] }[houding];
  for (const k of [-1, 1]) { const [s, e, h] = (houding === "vuist" && k > 0 ? [[.245, 1.36, 0], [.38, 1.53, .06], [.30, 1.80, .10]] : A).map(p => [p[0] * k, p[1], p[2]]); bol(s[0] * .93, s[1], 0, .070, .072, .068, 2, k, 6, 4); buis(s, e, .058, .050, 2, k); bol(...e, .050, .050, .050, 2, k, 5, 4); buis(e, h, .049, .036, 2, k); bol(...h, .042, .052, .042, 3, k, 6, 4); }
  if (houding === "film") voeg(new THREE.BoxGeometry(.155, .078, .010).translate(0, 1.60, .315), 6);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("zone", new THREE.Float32BufferAttribute(Z, 2)); return g;
}
function mensMateriaal(tijd) {
  const m = new THREE.MeshStandardMaterial({ roughness: .85, envMapIntensity: .5 }), VS = `attribute vec2 zone; attribute vec4 lot; uniform float tijd_; varying vec3 vK; varying float vHuid; varying float vHg;
    void beweeg(inout vec3 p){ float f=tijd_*(4.5+lot.x*3.)+lot.y*40.; float hup=max(0.,sin(f))*step(.45,lot.z); if(abs(zone.y)>.5){ vec3 s=vec3(.21*zone.y,1.36,0.); vec3 d=p-s; float a=sin(f*1.0+zone.y)*.16*zone.y, b=sin(f*1.3)*.10; d.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*d.xy; d.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*d.yz; p=s+d; } if(zone.x>4.5&&zone.x<5.5&&lot.w<.55) p=vec3(0.,1.66,0.); p.x+=sin(f*.5)*.018*p.y; p.y+=hup*.13; }`;
  const bouw = s => { s.uniforms.tijd_ = tijd; s.vertexShader = VS + "\n" + s.vertexShader.replace("#include <begin_vertex>", `vec3 transformed=position; beweeg(transformed); vHg=position.y;
      vec3 huid=lot.y<.72?mix(vec3(.80,.53,.38),vec3(.66,.39,.26),lot.x):mix(vec3(.40,.21,.12),vec3(.17,.085,.05),lot.x), haar=lot.w<.55?(lot.z<.35?vec3(.035,.022,.015):lot.z<.6?vec3(.16,.085,.035):lot.z<.8?vec3(.42,.27,.10):vec3(.34,.33,.32)):(lot.x<.4?vec3(.02,.05,.24):lot.x<.7?vec3(.62,.02,.015):vec3(.72)), broek=lot.x<.45?vec3(.045,.075,.15):lot.x<.7?vec3(.025):vec3(.20,.16,.11);
      vK=zone.x<.5?vec3(.05,.045,.04):zone.x<1.5?broek:zone.x<2.5?vec3(1.):zone.x<3.5?huid:zone.x<5.5?haar:vec3(.01); vHuid=(zone.x>2.5&&zone.x<3.5)?1.:0.;`); };
  m.onBeforeCompile = s => { bouw(s); s.vertexShader = s.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\n vJas_=(zone.x>1.5&&zone.x<2.5)?(abs(zone.y)>.5?.6:1.):0.; vPo=position;").replace("void main()", "varying float vJas_; varying vec3 vPo;\nvoid main()");
    s.fragmentShader = "varying vec3 vK; varying float vHuid; varying float vHg; varying float vJas_; varying vec3 vPo;\n" + s.fragmentShader.replace("#include <color_fragment>", `diffuseColor.rgb=mix(vK,vColor,step(.3,vJas_));
      if(vJas_>.8&&vPo.z>0.){ float r_=smoothstep(.011,.006,abs(vPo.x)); diffuseColor.rgb*=1.-.7*r_; diffuseColor.rgb*=1.-.35*smoothstep(.006,.002,abs(abs(vPo.x)-.105))*step(abs(vPo.y-1.0),.055); }     // rits en zakken
      if(vJas_>.3) diffuseColor.rgb*=1.-.4*smoothstep(1.40,1.44,vPo.y)*step(abs(vPo.x),.14);
      if(vHuid>.5&&vPo.z>.04&&vPo.y>1.5){ vec2 e=vec2(abs(vPo.x)-.030,vPo.y-1.655); diffuseColor.rgb*=1.-.88*smoothstep(1.,.6,length(e/vec2(.012,.009))); diffuseColor.rgb*=1.-.45*smoothstep(1.,.6,length(vec2(abs(vPo.x)-.030,vPo.y-1.676)/vec2(.018,.005))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.05,.04),.7*smoothstep(1.,.6,length(vec2(vPo.x,vPo.y-1.598)/vec2(.026,.009)))); }   // ogen, wenkbrauwen, mond diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.9,vHg));`);
    doorschijn(s, { tint: [1.3, .40, .22], sterk: 1.2 * DOORSCHIJN.huid, eigen: .2, rond: .9, masker: "vHuid" }); };
  m.customProgramCacheKey = () => "mens" + sssAan;
  m.diep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.diep.onBeforeCompile = bouw; return m;
}
function spandoekBeeld({ regels, achter, kleur, rand }) {
  return doekje(1024, regels.length > 1 ? 300 : 210, (g, b, h) => {
    const r = reeksKans(regels.join("").length * 77 + 3); g.fillStyle = achter; g.fillRect(0, 0, b, h); g.strokeStyle = rand; g.lineWidth = 16; g.strokeRect(14, 14, b - 28, h - 28); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = kleur; g.lineJoin = "round"; g.strokeStyle = kleur;
    regels.forEach((t, i) => { let m = regels.length > 1 ? 118 : 146; const f = () => g.font = `italic 800 ${m}px "Barlow Condensed","Arial Narrow",Impact,sans-serif`; f(); while (g.measureText(t).width > b - 110) { m -= 3; f(); } const y = h * (i + .5) / regels.length + (regels.length > 1 ? (i ? -8 : 10) : 5); let x = b / 2 - g.measureText(t).width / 2; g.textAlign = "left"; g.lineWidth = 5;
      for (const c of t) { g.save(); g.translate(x, y + (r() - .5) * 7); g.rotate((r() - .5) * .045); g.strokeText(c, 0, 0); g.fillText(c, 0, 0); g.restore(); x += g.measureText(c).width; } });       // met de hand geschilderd: letters staan niet perfect recht
    g.globalAlpha = .10; for (let i = 0; i < 26; i++) { g.fillStyle = r() < .5 ? "#000" : "#fff"; g.fillRect(r() * b, 0, 3 + r() * 26, h); } g.globalAlpha = 1; });
}
// zones: per groep supporters een lijst mensen. borden: plaatsen voor de spandoeken
function maakPubliek(scene, zones, borden, klok) {
  const tijd = { value: 0 }, mat = mensMateriaal(tijd), r = reeksKans(2024), o = new THREE.Object3D(), kl = new THREE.Color(), vormen = ["juich", "klap", "film", "vuist"].map(maakMens); klok.push(t => tijd.value = t);
  for (const lijst of zones) { if (!lijst.length) continue; const mid = lijst.reduce((a, p) => a.add(V3(p.x, p.y, p.z)), V3()).divideScalar(lijst.length), per = vormen.map(() => []); for (const p of lijst) { const w = r(); per[w < .46 ? 0 : w < .64 ? 1 : w < .80 ? 2 : 3].push(p); }
    per.forEach((l, v) => { if (!l.length) return; const g = vormen[v].clone(), lot = new Float32Array(l.length * 4).map(() => r()); g.setAttribute("lot", new THREE.InstancedBufferAttribute(lot, 4)); const m = new THREE.InstancedMesh(g, mat, l.length); m.position.copy(mid);
      l.forEach((p, i) => { o.position.set(p.x, p.y, p.z).sub(mid); o.rotation.set(0, p.d, 0); const s = p.s * (lot[i * 4 + 1] > .9 ? .72 : 1); o.scale.set(s * (.92 + lot[i * 4 + 2] * .2), s, s * (.95 + lot[i * 4] * .25)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, kl.set(JASSEN[Math.floor(r() * JASSEN.length)])); });
      m.computeBoundingSphere(); m.boundingSphere.radius += 1.5; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = mat.diep; scene.add(m); }); }
  // Spandoeken op twee stokken, boven de hoofden uit
  const beelden = SPANDOEKEN.map(s => { const c = spandoekBeeld(s), m = new THREE.MeshStandardMaterial({ map: tex(c), roughness: .9, side: THREE.DoubleSide }); m.onBeforeCompile = x => { x.uniforms.tijd_ = tijd; x.vertexShader = "uniform float tijd_;\n" + x.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position; { float w=1.-pow(abs(uv.x-.5)*2.,4.); transformed.z+=w*(.10*sin(tijd_*3.1+uv.x*7.+modelMatrix[3].x)+.05*sin(tijd_*5.7+uv.y*4.+uv.x*13.)); transformed.y-=w*.07; }"); x.fragmentShader = x.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=vec3(.62,.61,.58);"); doorschijn(x, { tint: [1.1, 1, .85], sterk: .9 * DOORSCHIJN.vlag, eigen: .4, rond: .8 }); }; m.customProgramCacheKey = () => "spandoek" + sssAan; return { m, h: 4.2 * c.height / c.width }; });
  const stok = new THREE.CylinderGeometry(.022, .022, 1, 5), hout = new THREE.MeshStandardMaterial({ color: "#a98a5c", roughness: .9 });
  borden.forEach((p, i) => { const { m, h } = beelden[i % beelden.length], g = new THREE.Group(), d = new THREE.Mesh(new THREE.PlaneGeometry(4.2, h, 20, 4), m); d.position.y = 2.15 + h / 2; d.castShadow = d.receiveShadow = true; g.add(d); for (const k of [-1, 1]) { const s = new THREE.Mesh(stok, hout); s.scale.y = 2.3 + h; s.position.set(k * 2.08, (2.3 + h) / 2 - .1, -.02); s.castShadow = true; g.add(s); } g.position.set(p.x, p.y, p.z); g.rotation.y = p.d; scene.add(g); });
}
