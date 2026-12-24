// ============================================================
//  DE AUTO'S
//  Elke auto is een 3D-model in de map autos/.
//  Modellen met licentie CC-BY: de maker moet vermeld blijven.
// ============================================================
"use strict";

// vlam = waar de boostvlam komt [zijwaarts, hoogte, achteraan] · remlicht = materiaal in het model dat oplicht
// lampen = zelf toegevoegde achterlichten · zwaai = blauwe zwaailichten · hoog = camera wat verder en hoger
const AUTOS = {
  r8: { naam: "Sportwagen", naamEN: "Supercar", bestand: "autos/r8.glb", kleuren: true, vlam: [.62, .28, -2.2], remlicht: "red_lights",
        maker: "wallon", model: "Audi R8", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/audi-r8-e17e438f076f4427a58d93aa779edaed" },
  f1: { naam: "Formulewagen", naamEN: "Formula car", bestand: "autos/f1.glb", vlam: [0, .62, -2.5], lampen: [[0, .47, -2.66]],
        maker: "chwashere123", model: "Gulf McLaren F1 2022", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/gulf-mclaren-f1-2022-car-dabbf81921e94065bfadbb5fd1b2ee5b" },
  roadster: { naam: "Roze roadster", naamEN: "Pink roadster", bestand: "autos/s2000.glb", vlam: [.5, .26, -2.1], remlicht: "red_glass",
        maker: "Ddiaz Design", model: "2003 Suki's Veilside Honda S2000", licentie: "CC BY-NC-SA 4.0", bron: "https://sketchfab.com/3d-models/2003-sukis-veilside-honda-s2000-2f2f-1daea6b886c34945bbb54c74dd6ef362" },
  coupe: { naam: "Oranje coupé", naamEN: "Orange coupe", bestand: "autos/supra.glb", vlam: [.55, .26, -2.2], remlicht: "red_glass",
        maker: "Ddiaz Design", model: "1994 Toyota Supra MK IV Bomex", licentie: "CC BY-NC-SA 4.0", bron: "https://sketchfab.com/3d-models/1994-toyota-supra-mk-iv-bomex-fast-furious-126c185845724e0eadb35229677ba44b" },
  busje: { naam: "Politiebusje", naamEN: "Police van", bestand: "autos/busje.glb", vlam: [.6, .36, -2.4], remlicht: "phare_ar", hoog: 1, zwaai: [[.45, 2.33, .85], [-.45, 2.33, .85]],
        maker: "Mickael Boitte", model: "Police car - Belgian VW Transporter", licentie: "CC BY-NC 4.0", bron: "https://sketchfab.com/3d-models/police-car-belgian-vw-transporter-35eaf9505e13464385404402ad865508" },
  kever: { naam: "Roestkever", naamEN: "Rusty beetle", bestand: "autos/kever.glb", vlam: [.25, .3, -1.95], hoog: .4,
        maker: "les83machines", model: "Beetle toy car", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/beetle-toy-car-5c2e39d9b3654acd94ad2dbb329577d8" },
  rally: { naam: "Rallywagen", naamEN: "Rally car", bestand: "autos/impreza.glb", vlam: [.42, .3, -2.1], remlicht: "taillight",
        maker: "Mateusz Woliński", model: "Subaru Impreza", licentie: "CC BY-NC 4.0", bron: "https://sketchfab.com/3d-models/subaru-impreza-7fb4298d5d8f4185b25bb2c43d7f3787" },
  terrein: { naam: "Terreinwagen", naamEN: "Off-roader", bestand: "autos/niva.glb", vlam: [.42, .35, -1.95], hoog: .3, lampen: [[.6, .55, -1.86], [-.6, .55, -1.86]],
        maker: "Uragan27", model: "Lada Niva 2121 tuning", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/lada-niva-2121-tuning-75389b8a92be4c26a8f5ddd466180c98" },
  bestel: { naam: "Oude bestelwagen", naamEN: "Vintage van", bestand: "autos/hy.glb", kleuren: true, vlam: [.6, .4, -2.35], remlicht: "rood_licht", hoog: 1.1,
        maker: "hans1240", model: "1972 Citroen HY", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/1972-citroen-hy-b646d6855b43453e8daa0f3aafdc5d8f" },
  riksja: { naam: "Riksja", naamEN: "Rickshaw", bestand: "autos/riksja.glb", vlam: [.35, .55, -1.55], remlicht: "M_Reflector_Red", hoog: 1,
        maker: "Arif | 3D Assets", model: "Realistic traditional Bangladeshi Rickshaw", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/realistic-traditional-bangladeshi-rickshaw-d533072e0a564aafaa32fb1b55635fbb" },
};
// Ook de stad is een model van iemand anders
const WERELDEN = [{ maker: "golukumar", model: "city", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/city-2e358ed084524a8f963c146a19637815" },
  { maker: "Katydid", model: "Cyberpunk city", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/cyberpunk-city-02edd77665eb470ead0729894a29975e" },
  { maker: "born2012", model: "Cyberpunk City - #1", licentie: "CC BY 4.0", bron: "https://sketchfab.com/3d-models/cyberpunk-city-1-14d2eaa145ee42938e004115871adf6c" }];
const LICENTIES = { "CC BY 4.0": "by", "CC BY-NC 4.0": "by-nc", "CC BY-NC-SA 4.0": "by-nc-sa" };
const KLEUREN = { zilver: "#8f959d", blauw: "#0b3fae", groen: "#07452c", rood: "#b0150f", oranje: "#e05a08", zwart: "#0c0d10" };

const modellen = {};                                        // al geladen modellen
function laadModel(soort, bijVoortgang) {
  return modellen[soort] ||= new Promise((goed, fout) => {
    const lader = new THREE.GLTFLoader();
    lader.register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: "gewone-beelden" }; });
    lader.load((window.MAP || "") + (soort in AUTOS ? AUTOS[soort].bestand : soort), g => goed(g.scene), e => bijVoortgang && bijVoortgang(e.loaded), e => { delete modellen[soort]; fout(e); });
  });
}

let _gloed;
function gloedBeeld() {                                     // zachte lichtvlek voor de zwaailichten
  if (_gloed) return _gloed;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.25, "rgba(255,255,255,.5)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return _gloed = new THREE.CanvasTexture(c);
}

// Maakt een rijdende auto. Met spook = true wordt het een doorzichtige ghost.
async function maakAuto(soort, spook, bijVoortgang) {
  const info = AUTOS[soort], bron = await laadModel(soort, bijVoortgang), groep = new THREE.Group(), model = bron.clone(true);
  const wielen = [], lakken = [], remmen = [];
  groep.add(model);

  if (spook) {
    const glas = new THREE.MeshStandardMaterial({ color: "#8fd8ff", emissive: "#2f86c0", emissiveIntensity: .5, transparent: true, opacity: .3, roughness: .4 });
    const zwaar = /^(black|pure_black|matte_black|secondary|chrome|generic|Steer|calipers|brake|calip|gyro|reflet|dessous|interieur.*)$|Interior|Engine|Coloured|Grille|LightA|Calliper/, weg = [];
    model.traverse(o => { if (o.isMesh) { if (zwaar.test(o.material.name)) weg.push(o); o.material = glas; } });
    weg.forEach(o => o.removeFromParent());
    return { soort, groep, wielen, vlammen: [], verf() {}, rem() {}, bij() {} };
  }

  const eigen = new Map();                                  // elke auto krijgt eigen kopieën van de materialen
  model.traverse(o => {
    if (!o.isMesh) return;
    if (!eigen.has(o.material)) {
      const m = o.material.clone(); eigen.set(o.material, m); m.envMapIntensity = 1.15;
      if (m.name === "body") { m.metalness = .55; m.roughness = .32; m.clearcoat = 1; m.clearcoatRoughness = .06; lakken.push(m); }
      if (m.name === "Livery" || m.name === "Livery_Wings") { m.metalness = .15; m.roughness = .3; }
      if (/Paint/.test(m.name)) { m.metalness = .15; m.roughness = .28; }
      if (m.name === "carosserieLOW.1") { m.metalness = 0; m.roughness = .35; }
      if (/^(vitres|trans$)|Window/.test(m.name)) { m.roughness = .06; m.metalness = 0; m.depthWrite = false; }
      if (m.name === "glass") { m.opacity = .4; m.roughness = .04; m.depthWrite = false; }
      if (m.name === "white_lights") { m.emissive.set("#eaf4ff"); m.emissiveIntensity = 1.6; }
      if (m.name === info.remlicht) { m.emissive.set("#ff1505"); m.toneMapped = false; if (m.map) { m.emissiveMap = m.map; m.emissive.set("#ff6050"); } remmen.push(m); }
      for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = 8;
    }
    o.material = eigen.get(o.material); o.castShadow = !/glass|Window|vitres|opacity|Glass/.test(o.material.name); o.receiveShadow = false;
  });
  for (const [x, y, z] of info.lampen || []) {
    const m = new THREE.MeshStandardMaterial({ color: "#300", emissive: "#ff1505" }), l = new THREE.Mesh(new THREE.BoxGeometry(.08, .11, .03), m); l.position.set(x, y, z); groep.add(l); remmen.push(m);
  }
  const zwaai = (info.zwaai || []).map(([x, y, z]) => {
    const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: gloedBeeld(), color: "#2f6bff", blending: THREE.AdditiveBlending, depthWrite: false })); l.position.set(x, y, z); groep.add(l); return l;
  });
  // Wielen losmaken: "as" stuurt, "rol" draait rond
  for (const o of [...model.children]) if (o.name.startsWith("wiel")) {
    const as = new THREE.Group(), rol = new THREE.Group(); as.position.copy(o.position); o.position.set(0, 0, 0); model.add(as); as.add(rol); rol.add(o); wielen.push({ as, rol, voor: o.name.includes("voor") });
  }
  const vlammen = [], [vx, vy, vz] = info.vlam;
  for (const x of vx ? [-vx, vx] : [0]) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(.12, 1.3, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#6fd0ff", transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
    f.rotation.x = -Math.PI / 2; f.position.set(x, vy, vz - .65); f.visible = false; groep.add(f); vlammen.push(f);
  }
  return { soort, groep, wielen, vlammen, verf: naam => lakken.forEach(m => m.color.set(KLEUREN[naam] || KLEUREN.zilver)), rem: sterkte => remmen.forEach(m => m.emissiveIntensity = sterkte),
    bij: t => zwaai.forEach((l, i) => l.scale.setScalar((Math.floor(t * 7) + i) % 2 ? 2.3 : .5)) };
}
