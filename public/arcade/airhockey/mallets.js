// mallets.js: de versiering op de pusher van elke tegenstander, en het effect rond jouw eigen pusher
export function versier(T, P, soort) {
  const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .5, ...o }), zet = (g, m, x = 0, y = 0, z = 0, r) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); if (r) q.rotation.set(...r); q.castShadow = true; P.add(q); return q; }, ring = (r, d, m, y) => zet(new T.TorusGeometry(r, d, 10, 40), m, 0, y, 0, [Math.PI / 2, 0, 0]);
  if (soort === 'dealer') { // pet en een gouden ketting
    const p = mat('#2fae5a', { roughness: .8 }); zet(new T.SphereGeometry(.25, 24, 12, 0, 7, 0, 1.5), p, 0, .62); const kl2 = mat('#166b36', { roughness: .8 }); zet(new T.CylinderGeometry(.21, .21, .035, 24), kl2, 0, .63, .17).scale.z = 1.25; zet(new T.SphereGeometry(.035, 10, 8), kl2, 0, .88); zet(new T.CircleGeometry(.075, 20), mat('#ffcc4d', { metalness: .6 }), 0, .75, .222, [-.55, 0, 0]); const g = mat('#ffcc4d', { metalness: 1, roughness: .2 }); for (let i = 0; i < 18; i++) zet(new T.TorusGeometry(.04, .013, 6, 12), g, Math.cos(i * .349) * .33, .27, Math.sin(i * .349) * .33, [i % 2 ? 1.57 : .4, i * .349, 0]);
  }
  if (soort === 'surfer') { // surfplank en een bloemenkrans
    const s = new T.Shape(); s.moveTo(0, .52); s.quadraticCurveTo(.17, .2, .12, -.32); s.quadraticCurveTo(.06, -.46, 0, -.46); s.quadraticCurveTo(-.06, -.46, -.12, -.32); s.quadraticCurveTo(-.17, .2, 0, .52); zet(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), mat('#ffe04a', { roughness: .25 }), 0, .8, 0, [-Math.PI / 2, 0, .5]); zet(new T.BoxGeometry(.03, .02, .9), mat('#ff5a4a'), 0, .845, 0, [0, .5, 0]);
    for (let i = 0; i < 11; i++) for (let k = 0; k < 4; k++) { const a = i * .571, q = k * 1.571; zet(new T.SphereGeometry(.035, 8, 6), mat(['#ff5fa8', '#ffffff', '#ffd23d'][i % 3]), Math.cos(a) * .34 + Math.cos(q) * .035, .25, Math.sin(a) * .34 + Math.sin(q) * .035); }
  }
  if (soort === 'nerd') { // bril, strikje en een pennetje
    const z = mat('#11131a', { roughness: .25 }); for (const k of [-1, 1]) { zet(new T.TorusGeometry(.105, .024, 10, 28), z, k * .125, .6, .2, [-.5, 0, 0]); zet(new T.CircleGeometry(.1, 24), mat('#c9f3ff', { transparent: true, opacity: .55, emissive: '#7fdcff', emissiveIntensity: .5 }), k * .125, .6, .2, [-.5, 0, 0]); zet(new T.ConeGeometry(.08, .15, 4), mat('#ff3d5a'), k * .075, .32, .25, [0, 0, k * 1.57]); } zet(new T.BoxGeometry(.06, .022, .022), z, 0, .61, .21); zet(new T.SphereGeometry(.03, 8, 8), mat('#ff3d5a'), 0, .32, .26); zet(new T.SphereGeometry(.2, 18, 10, 0, 7, 0, 1.1), mat('#6b3f22', { roughness: .9 }), 0, .62, -.03);
  }
  if (soort === 'goblin') { // scheve punthoed met gouden gesp
    const h = mat('#6b1f2b', { roughness: .9 }); zet(new T.CylinderGeometry(.34, .36, .03, 28), h, 0, .68); zet(new T.ConeGeometry(.2, .36, 20), h, 0, .86); zet(new T.ConeGeometry(.095, .3, 14), h, .07, 1.06, .02, [0, 0, -.75]); ring(.2, .025, mat('#e8b84a', { metalness: 1, roughness: .25 }), .72); for (const k of [-1, 1]) zet(new T.ConeGeometry(.055, .2, 10), mat('#7dbb46'), k * .25, .56, 0, [0, 0, -k * 1.25]);
  }
  if (soort === 'playmaker') { // aanvoerdersband en een kleine gouden bal
    const g = mat('#ffd23d', { roughness: .6 }); for (const y of [.36, .4, .44]) ring(.18, .024, g, y); zet(new T.IcosahedronGeometry(.13, 1), mat('#ffffff', { roughness: .3, flatShading: true }), 0, .88); ring(.15, .02, mat('#e8b84a', { metalness: 1, roughness: .2 }), .78);
  }
  if (soort === 'santa') { // kerstmuts, witte bontranden en een riem
    const w = mat('#fbfdff', { roughness: 1 }), r = mat('#d3141f', { roughness: .8 }); ring(.52, .055, w, .2); ring(.215, .05, w, .64); zet(new T.ConeGeometry(.21, .34, 22), r, 0, .82); zet(new T.ConeGeometry(.11, .3, 14), r, .1, .98, .04, [.2, 0, -1.05]); zet(new T.SphereGeometry(.075, 14, 10), w, .26, 1.03, .07); ring(.185, .026, mat('#15161a'), .36); zet(new T.BoxGeometry(.1, .08, .03), mat('#ffcc4d', { metalness: 1, roughness: .25 }), 0, .36, .2);
  }
}
// Effect rond jouw pusher. Kies het in het menu. Een nieuw effect = een regel in EFFECTS (levels.js) en een regel in SOORTEN hieronder.
// per = deeltjes per seconde, maat = grootte, duur = levensduur, op = snelheid omhoog, val = zwaartekracht, uit = snelheid naar buiten
const SOORTEN = {
  fire: { per: 95, maat: .62, duur: .6, op: 1.5, val: -1.5, uit: .25, kl: ['#ff3d0a', '#ff7a1a', '#ffc04a'] },
  ice: { per: 46, maat: .4, duur: 1, op: .7, val: 1, uit: .8, kl: ['#9fdcff', '#ffffff', '#d5f2ff'], ster: 6 },
  stars: { per: 34, maat: .52, duur: .85, op: 1.8, val: 2.6, uit: 1.1, kl: ['#fff0a0', '#ffffff', null], ster: 4 },
  rainbow: { per: 80, maat: .5, duur: .75, op: .5, val: .2, uit: .3 }
};
export function maakEffect(T, toneel, spat, P, gloed) {
  const soort = MIJN.effect, S = SOORTEN[soort], lak = P.children[0].material, tint = new T.Color(), doek = (n, f) => { const k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'); f(x); const t = new T.CanvasTexture(k); t.x = x; return t; };
  const N = 130, D = []; let rest = 0, wijzer = 0, geo, plaats, kleur, vlak, klok2 = 0;
  if (S) {
    const map = doek(64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, S.ster ? '#ffffff80' : '#fff'); g.addColorStop(S.ster ? .3 : .45, S.ster ? '#ffffff20' : '#ffffff70'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); if (S.ster) { x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < S.ster * 2; i++) { const a = i * Math.PI / S.ster, r = i % 2 ? 5 : 30; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); } });
    geo = new T.BufferGeometry(); plaats = new Float32Array(N * 3).fill(-99); kleur = new Float32Array(N * 3); geo.setAttribute('position', new T.BufferAttribute(plaats, 3)); geo.setAttribute('color', new T.BufferAttribute(kleur, 3)); for (let i = 0; i < N; i++) D.push({ l: 0, k: new T.Color() });
    const p = new T.Points(geo, new T.PointsMaterial({ size: S.maat, map, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); p.frustumCulled = false; p.renderOrder = 6; toneel.add(p);
  }
  if (soort === 'lightning') { vlak = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ map: doek(256, () => {}), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); vlak.rotation.x = -Math.PI / 2; vlak.renderOrder = 6; toneel.add(vlak); }
  return dt => {
    const x = P.position.x, z = P.position.z, v = Math.hypot(jij.vx, jij.vy) / 100, aan = P.visible && P.position.y < .05, t = rustig ? .6 : tijd;
    if (soort === 'rainbow') { tint.setHSL(t * .22 % 1, 1, .5); lak.color.copy(tint); gloed.material.color.copy(tint); }
    if (soort === 'glow') { gloed.scale.setScalar(3.6 + Math.sin(t * 3) * .5); gloed.material.color.set(MIJN.kleur).multiplyScalar(1.8); gloed.material.opacity = aan ? 1 : 0; }
    if (soort === 'fire') { gloed.material.color.set('#ff6a1c'); gloed.scale.setScalar(2.9 + Math.sin(t * 13) * .15); }
    if (vlak) { vlak.visible = aan; vlak.position.set(x, .2, z); klok2 -= dt; if (klok2 <= 0 && !(rustig && klok2 > -9)) { klok2 = rustig ? 1e9 : .045; const c = vlak.material.map.x; c.clearRect(0, 0, 256, 256); c.lineCap = 'round'; c.shadowColor = '#49b4ff'; for (let k = 0; k < 6; k++) { let a = Math.random() * 6.283, r = 52; const pad = [[128 + Math.cos(a) * r, 128 + Math.sin(a) * r]], draai = Math.random() < .5 ? 1 : -1; for (let j = 0; j < 8; j++) { a += draai * (.05 + Math.random() * .22); r = 50 + Math.random() * (14 + j * 5); pad.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r]); } for (const [d, kl, sch] of [[6, '#2f8fffa0', 16], [2.4, '#ffffff', 6]]) { c.lineWidth = d; c.strokeStyle = kl; c.shadowBlur = sch; c.beginPath(); pad.forEach(q => c.lineTo(...q)); c.stroke(); } } vlak.material.map.needsUpdate = true; } }
    if (!S) return;
    if (aan && !rustig) { rest += dt * S.per * (.55 + Math.min(1, v * .1)); while (rest > 1) { rest--; const d = D[wijzer = (wijzer + 1) % N], a = Math.random() * 6.283, r = .36 + Math.random() * .24, k = S.kl ? S.kl[Math.random() * S.kl.length | 0] : null; Object.assign(d, { l: 1, x: x + Math.cos(a) * r, y: .1 + Math.random() * .1, z: z + Math.sin(a) * r, a: Math.cos(a) * S.uit, b: S.op * (.5 + Math.random() * .7), c: Math.sin(a) * S.uit }); if (S.kl) d.k.set(k || MIJN.kleur); else d.k.setHSL((t * .5 + a / 6.283) % 1, 1, .5); } }
    for (let i = 0; i < N; i++) { const d = D[i]; if (d.l > 0) { d.l -= dt / S.duur; d.b -= S.val * dt; d.x += d.a * dt; d.y = Math.max(.05, d.y + d.b * dt); d.z += d.c * dt; } const h = Math.max(0, d.l); plaats[i * 3] = d.x || 0; plaats[i * 3 + 1] = h ? d.y : -99; plaats[i * 3 + 2] = d.z || 0; kleur[i * 3] = d.k.r * h; kleur[i * 3 + 1] = d.k.g * h; kleur[i * 3 + 2] = d.k.b * h; } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
}
