// ============================================================
//  DE RALLYSTART: startklok met lampen en de starter met zijn vlag
//  START.toer     = hoeveel seconden de camera rond de auto draait
//  START.tellen   = van hoeveel er afgeteld wordt (hoogstens 5: er zijn 5 rode lampen)
//  START.opnieuw  = hetzelfde, maar bij een herstart (dan zonder toertje)
// ============================================================
const START = { toer: 7, tellen: 5, opnieuw: 3 };

// q = het punt van de weg waar de auto vertrekt, H = halve breedte van de weg
function maakStart(scene, q, H, klok) {
  const g = new THREE.Group(), zwart = new THREE.MeshStandardMaterial({ color: "#15181c", roughness: .6 }), staal = new THREE.MeshStandardMaterial({ color: "#8d949b", roughness: .45, metalness: .6 });
  const zet = (vorm, stof, x, y, z, ouder = g) => { const m = new THREE.Mesh(vorm, stof); m.position.set(x, y, z); m.castShadow = true; ouder.add(m); return m; };
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(q.r, V3(0, 1, 0), q.r.clone().cross(V3(0, 1, 0)))); g.position.copy(q.p); scene.add(g);   // in deze groep: x = naar rechts, z = naar achter

  // Startklok rechts van de weg: cijfer bovenaan, daaronder vijf rode lampen en één groene
  const paal = new THREE.Group(); paal.position.set(H + .35, 0, -6); paal.rotation.y = -.3; g.add(paal);
  zet(new THREE.CylinderGeometry(.05, .05, 1.5, 8), staal, 0, .75, 0, paal); zet(new THREE.BoxGeometry(.9, .06, .7), staal, 0, .03, 0, paal); zet(new THREE.BoxGeometry(1.15, 1.75, .18), zwart, 0, 2.3, 0, paal);
  const doek = doekje(256, 224, () => {}), beeld = tex(doek), x = doek.getContext("2d"), cijfer = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .89), new THREE.MeshBasicMaterial({ map: beeld })); cijfer.position.set(0, 2.68, .1); paal.add(cijfer);
  const rond = new THREE.CircleGeometry(.085, 20), rood = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(rond, new THREE.MeshBasicMaterial()); m.position.set((i - 2) * .205, 2.06, .1); paal.add(m); return m.material; });
  const groen = new THREE.Mesh(new THREE.PlaneGeometry(.98, .26), new THREE.MeshBasicMaterial()); groen.position.set(0, 1.71, .1); paal.add(groen);

  // De starter: staat links, stapt naar voor bij het aftellen en houdt de vlag voor de auto
  const mens = new THREE.Group(), mat = mensMateriaal({ value: 0 }), vorm = maakMens("start"); mens.rotation.y = Math.PI / 2; g.add(mens);
  vorm.setAttribute("lot", new THREE.InstancedBufferAttribute(new Float32Array([.3, .3, .2, .2]), 4));
  const lijf = new THREE.InstancedMesh(vorm, mat, 1); lijf.setMatrixAt(0, new THREE.Matrix4()); lijf.setColorAt(0, new THREE.Color("#ff5a0a")); lijf.castShadow = lijf.receiveShadow = true; lijf.customDepthMaterial = mat.diep; lijf.frustumCulled = false; mens.add(lijf);
  const vlag = new THREE.Group(); vlag.position.set(0, 1.23, .46); mens.add(vlag); zet(new THREE.CylinderGeometry(.016, .016, 1.75, 6).rotateX(Math.PI / 2), staal, 0, 0, .72, vlag);
  const driekleur = tex(doekje(96, 64, c => ["#111", "#f7d117", "#d8232a"].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 32, 0, 33, 64); })));
  zet(new THREE.PlaneGeometry(.9, .62).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: driekleur, roughness: .9, side: THREE.DoubleSide }), 0, -.32, 1.13, vlag);

  let stand = -1, stap = 0, op = 0;
  // n = 5 … 1 tijdens het aftellen, 0 = groen, null = wachten
  function toon(n) {
    if (n === stand) return; stand = n;
    x.fillStyle = "#07090b"; x.fillRect(0, 0, 256, 224); x.fillStyle = n === 0 ? "#3dff7a" : "#ffb020"; x.font = 'italic 800 ' + (n === 0 ? 150 : 210) + 'px "Barlow Condensed","Arial Narrow",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n === null ? "–" : n || "GO", 122, 122); beeld.needsUpdate = true;
    rood.forEach((m, i) => m.color.set(n === null || i < n ? "#ff2214" : "#2a0705")); groen.material.color.set(n === 0 ? "#27ff62" : "#05260f");      // elke seconde gaat er een rode lamp uit
  }
  toon(null);
  klok.push((t, dt) => {
    const telt = stand > 0; stap += ((telt ? 1 : 0) - stap) * (1 - Math.exp(-dt * (telt ? 3.5 : 2.5))); op += ((stand === 0 ? 1 : 0) - op) * (1 - Math.exp(-dt * 13));
    mens.position.set(-(H + .5) + stap * (H - 1.95), Math.abs(Math.sin(stap * 9)) * .03, -2.75); vlag.rotation.x = stand === null ? .95 : -op * 1.9;                    // vlag omlaag, voor de auto, of omhoog
  });
  return { toon };
}
