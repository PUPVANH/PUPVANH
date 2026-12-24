// straat.js: level 1, een veldje in krijt voor de garage, op een zomeravond
import bouw from '../basis.js';
const THEMA = {
  gloed: '#ffc66e', hout: '#b98a55', goud: '#c9ced6', steen: '#6f6a66', jij: MIJN.kleur, hij: LEVEL.stijl[0], mist: ['#5a5670', 30, 95], donker: .35, bord: '#1d3a34',
  licht: { omgeving: ['#2a2c40', '#ffd9a0', '#8fa0d8', 3], hemel: ['#b9b8e6', '#6a5648', 1.6], spot: ['#ffe3b8', 620], zon: ['#ff9f6a', 1.1, -20, 12, 14] }
};
function vlak(x, w, h, kans, px) {                    // asfalt met een veld in stoepkrijt
  x.fillStyle = '#3b3d44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 42000; i++) { const k = 40 + kans() * 90 | 0; x.fillStyle = `rgba(${k},${k},${k + 6},.5)`; x.fillRect(kans() * w, kans() * h, 2, 2); }
  for (let i = 0; i < 5; i++) { let a = kans() * w, b = kans() * h, q = kans() * 7; x.strokeStyle = '#15161a'; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 14; k++) { q += (kans() - .5) * 1.4; a += Math.cos(q) * 26; b += Math.sin(q) * 26; x.lineTo(a, b); } x.stroke(); }
  const krijt = (kl, dik, pad) => { x.strokeStyle = kl; for (let i = 0; i < 4; i++) { x.globalAlpha = .35; x.lineWidth = dik * (.5 + kans() * .6); x.setLineDash([14 + kans() * 30, 1 + kans() * 3]); x.save(); x.translate((kans() - .5) * 5, (kans() - .5) * 5); x.beginPath(); pad(); x.stroke(); x.restore(); } x.setLineDash([]); x.globalAlpha = 1; };
  krijt('#fff', 13, () => { x.moveTo(0, h / 2); x.lineTo(w, h / 2); }); krijt('#ffd35c', 13, () => x.arc(w / 2, h / 2, 1.2 * px, 0, 7)); krijt('#ff8fb0', 12, () => x.arc(w / 2, 0, 1.95 * px, 0, 7)); krijt('#8fd3ff', 12, () => x.arc(w / 2, h, 1.95 * px, 0, 7));
  krijt('#ffd35c', 9, () => { const a = 190, b = 560; x.arc(a, b, 46, 0, 7); for (let i = 0; i < 9; i++) { const q = i * .698; x.moveTo(a + Math.cos(q) * 62, b + Math.sin(q) * 62); x.lineTo(a + Math.cos(q) * 92, b + Math.sin(q) * 92); } });
  krijt('#9be38a', 9, () => { for (let i = 0; i < 4; i++) x.rect(760 + (i % 2 ? 40 : 0) - 40, 1130 + i * 78, 78, 78); }); krijt('#ff8fb0', 9, () => { for (let i = 0; i < 11; i++) { const q = -Math.PI / 2 + i * Math.PI * .8; x.lineTo(210 + Math.cos(q) * 70, 1250 + Math.sin(q) * 70); } });
}
function decor({ T, maak, tex, std, kans, zet, gloei, veel, vast, bord, spat, toneel }) {
  const steen = maak(512, 512, (x, w, h) => { x.fillStyle = '#b7aa9c'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let k = -1; k < 8; k++) { const g = kans() * 50 | 0; x.fillStyle = `rgb(${150 + g},${74 + g * .7},${56 + g * .5})`; x.fillRect(k * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } });
  const g = zet(new T.PlaneGeometry(90, 60), std({ color: '#8a8a94', map: tex(maak(512, 512, x => { x.fillStyle = '#6a6a72'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16000; i++) { const k = 60 + kans() * 110 | 0; x.fillStyle = `rgba(${k},${k},${k},.5)`; x.fillRect(kans() * 512, kans() * 512, 2, 2); } }), 14, 10), roughness: .8 }), 0, -2.1, 0); g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  // gevel met garagepoort, ramen en deur
  zet(new T.BoxGeometry(44, 11, 1), std({ map: tex(steen, 7, 1.8), roughness: .95 }), 0, 3.4, -14.5); zet(new T.BoxGeometry(45, .5, 1.6), std({ color: '#4a4550' }), 0, 9, -14.4); zet(new T.BoxGeometry(9.4, 5.9, .3), std({ color: '#e9e2d2' }), 0, .85, -13.95);
  for (let i = 0; i < 5; i++) zet(new T.BoxGeometry(8.6, 1, .16), std({ color: '#3f6f78', roughness: .5 }), 0, -1.5 + i * 1.08, -13.8); bord(6.2, 0, 6.1, -13.85); zet(new T.BoxGeometry(6.6, 2.7, .2), std({ color: '#7a5334' }), 0, 6.1, -13.98);
  const raam = (x, y, aan) => { zet(new T.BoxGeometry(2.6, 3, .2), std({ color: '#efe8d8' }), x, y, -13.95); const m = zet(new T.PlaneGeometry(2.2, 2.6), new T.MeshBasicMaterial({ color: aan ? '#ffcf7d' : '#39425c' }), x, y, -13.82); for (const d of [[2.2, .1], [.1, 2.6]]) zet(new T.BoxGeometry(d[0], d[1], .06), std({ color: '#efe8d8' }), x, y, -13.8); if (aan) gloei('#ffb75a', x, y, -13.4, 7).material.opacity = .22; return m; };
  raam(-8, 1.6, 1); raam(8, 1.6, 0); raam(-13.5, 1.6, 0); raam(13.5, 1.6, 1); raam(-8, 6.4, 0); raam(8, 6.4, 1); raam(13.5, 6.4, 0); raam(-13.5, 6.4, 1);
  // straatlamp, vuilbakken, kisten, fiets-loos en netjes
  zet(new T.CylinderGeometry(.1, .15, 9.5, 10), std({ color: '#2c3440', metalness: .6, roughness: .5 }), -8.6, 2.6, -8); zet(new T.BoxGeometry(2.2, .14, .3), std({ color: '#2c3440' }), -7.6, 7.3, -8); const lamp = zet(new T.BoxGeometry(.9, .12, .34), new T.MeshBasicMaterial({ color: '#ffe9bd' }), -6.8, 7.2, -8), halo = gloei('#ffcf8a', -6.8, 7.1, -8, 6), pl = new T.PointLight('#ffc98a', 70, 26, 1.7); pl.position.set(-6.8, 6.6, -8); toneel.add(pl);
  veel(vast([[new T.CylinderGeometry(.75, .6, 2, 16), '#3f7d57', 0, 1, 0], [new T.CylinderGeometry(.82, .82, .22, 16), '#2f5f42', 0, 2.1, 0]]), std({ vertexColors: true, roughness: .5 }), [{ x: 7.4, y: -2.1, z: -11.8 }, { x: 9.2, y: -2.1, z: -12 }]); veel(new T.BoxGeometry(1.5, 1.1, 1.1), std({ color: '#d39a52', map: tex(steen, .01, .01), roughness: .8 }), [{ x: -7.4, y: -1.55, z: -11.8, hoek: .2 }, { x: -9, y: -1.55, z: -12, hoek: -.1 }, { x: -8.2, y: -.45, z: -11.9, hoek: .4 }]);
  // lampjes boven de straat
  const L = []; for (const z of [-9, -4]) for (let i = 0; i <= 18; i++) { const q = i / 18; L.push({ x: -13 + q * 26, y: 7.6 - Math.sin(q * Math.PI) * 1.9 + (z > -5 ? .8 : 0), z }); } const bol = veel(new T.SphereGeometry(.13, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), L), kl = new T.Color(), kleuren = ['#ffd27a', '#ff8f7a', '#8fe0c0', '#8fc4ff']; for (const z of [0, 19]) zet(new T.TubeGeometry(new T.CatmullRomCurve3(L.slice(z, z + 19).map(p => new T.Vector3(p.x, p.y + .12, p.z))), 40, .02, 4), std({ color: '#22242c' }));
  // avondlucht en daken
  zet(new T.SphereGeometry(110, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: tex(maak(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h * .55); g.addColorStop(0, '#2b3f78'); g.addColorStop(.7, '#8d6fa0'); g.addColorStop(1, '#ffae7a'); x.fillStyle = g; x.fillRect(0, 0, w, h); })) }));
  return {
    vlucht: [[7, 1.2, 9.5], [2, 5, 13]], kijk: [[-1, 2.5, -9], [0, 2, -8]],
    gebeurt(e, eigen) { if (e.soort === 'goal') for (let i = 0; i < 12; i++) spat((Math.random() - .5) * 8, 4, (Math.random() - .5) * 12, 6, kleuren[i % 4], 1.4, 1, 2.5); },
    teken({ s, show, goalNu, t, g }) { L.forEach((p, i) => { let a = show ? +(s > .3 + (i % 19) * .06) : 1; if (goalNu) a = 1 - g * .7 * (.5 + .5 * Math.sin(s * 9 + i)); bol.setColorAt(i, kl.set(kleuren[i % 4]).multiplyScalar(.12 + a * 1.2)); }); bol.instanceColor.needsUpdate = true; const f = show ? zacht((s - .1) / .2) : 1; pl.intensity = 70 * f; halo.material.opacity = .7 * f; lamp.material.color.setScalar(.2 + .8 * f); }
  };
}
await bouw({ THEMA, vlak, decor });
