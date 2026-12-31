// ============================================================
//  VAN BLOKKEN NAAR BAAN
//  Zet de lijst uit baan.js om in een punt per meter, met richting,
//  "boven" en "rechts". Het rijden en het tekenen gebruiken die punten.
// ============================================================


const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
const glad = t => (1 - Math.cos(Math.PI * klem(t, 0, 1))) / 2;

function bouwBaan(baan) {
  const half = baan.breedte / 2, ruw = [], merken = [];
  const beg = baan.begin || { x: 0, z: 0, hoogte: 1.2, koers: 0 };
  let p = V3(beg.x, beg.hoogte, beg.z), koers = beg.koers * Math.PI / 180;   // koers 0 = richting +x
  const vooruit = k => V3(Math.cos(k), 0, Math.sin(k)), naarRechts = k => V3(-Math.sin(k), 0, Math.cos(k));
  const zet = (punt, op, vast = true, soort = "") => ruw.push({ p: punt, op, vast, soort });

  for (const b of baan.blokken) {
    const begin = ruw.length, dy = b.hoogte || 0, y0 = p.y;
    if (b.blok === "recht") {
      const f = vooruit(koers);
      for (let i = 0; i < b.lengte; i++) { const q = p.clone().addScaledVector(f, i); q.y = y0 + dy * glad(i / b.lengte); zet(q, V3(0, 1, 0)); }
      p.addScaledVector(f, b.lengte); p.y = y0 + dy;
    }
    if (b.blok === "bocht") {
      const hoek = b.hoek * Math.PI / 180, kant = Math.sign(hoek), r = b.straal, n = Math.round(Math.abs(hoek) * r);
      const mid = p.clone().addScaledVector(naarRechts(koers), kant * r);
      for (let i = 0; i < n; i++) {
        const t = i / n, k = koers + hoek * t, q = mid.clone().addScaledVector(naarRechts(k), -kant * r);
        // De weg kantelt geleidelijk, zodat je geen bult voelt. Een zwevende baan kantelt om haar midden.
        const over = Math.min(.5, 70 / n), schuin = (b.helling || 0) * Math.PI / 180 * glad(t / over) * glad((1 - t) / over);
        q.y = y0 + dy * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI)) + (baan.begin ? 0 : (half + (baan.kerb || 0)) * Math.sin(schuin));
        zet(q, V3(0, Math.cos(schuin), 0).addScaledVector(naarRechts(k), kant * Math.sin(schuin)));
      }
      koers += hoek; p = mid.addScaledVector(naarRechts(koers), -kant * r); p.y = y0 + dy;
    }
    if (b.blok === "looping") {
      const f = vooruit(koers), zij = naarRechts(koers), n = Math.round(2 * Math.PI * b.straal);
      for (let i = 0; i < n; i++) {
        const h = 2 * Math.PI * i / n, q = p.clone().addScaledVector(f, Math.sin(h) * b.straal).addScaledVector(zij, b.zij * glad(i / n));
        q.y += b.straal * (1 - Math.cos(h));
        zet(q, V3(0, Math.cos(h), 0).addScaledVector(f, -Math.sin(h)), true, "looping");
      }
      p.addScaledVector(zij, b.zij);
    }
    if (b.blok === "schans") {
      const f = vooruit(koers), l = 30, gat = b.gat, val = b.val || 0;
      for (let i = 0; i <= l; i++) { const q = p.clone().addScaledVector(f, i); q.y += b.hoog * (i / l) ** 1.7; zet(q, V3(0, 1, 0), true, "schans"); }
      for (let i = 1; i < gat; i++) { const q = p.clone().addScaledVector(f, l + i); q.y += b.hoog - (b.hoog + val) * i / gat; zet(q, V3(0, 1, 0), false, "gat"); }
      p.addScaledVector(f, l + gat); p.y -= val;
    }
    merken.push({ b, begin, eind: ruw.length });
  }

  // Beklimmingen uit baan.js erbij tellen, met een vloeiende lijn door de opgegeven hoogtes
  const H = baan.heuvels; if (H) ruw.forEach((q, i) => { let k = 0; while (k < H.length - 2 && H[k + 1][0] <= i) k++; const [a, b] = [H[k], H[k + 1]], g = m => { const v = H[Math.max(0, m - 1)], w = H[Math.min(H.length - 1, m + 1)]; return (w[1] - v[1]) / (w[0] - v[0]); }, l = b[0] - a[0], t = klem((i - a[0]) / l, 0, 1), t2 = t * t, t3 = t2 * t; q.p.y += a[1] * (2 * t3 - 3 * t2 + 1) + b[1] * (3 * t2 - 2 * t3) + g(k) * l * (t3 - 2 * t2 + t) + g(k + 1) * l * (t3 - t2); });

  // Overgangen gladder maken, maar de rand van een schans blijft scherp
  for (let ronde = 0; ronde < 10; ronde++) {
    const oud = ruw.map(r => ({ p: r.p.clone(), op: r.op.clone() }));
    for (let i = 1; i < ruw.length - 1; i++) {
      if ([-1, 0, 1].some(d => !ruw[i + d].vast) || !ruw[Math.min(i + 2, ruw.length - 1)].vast) continue;
      ruw[i].p.copy(oud[i - 1].p).add(oud[i + 1].p).addScaledVector(oud[i].p, 2).multiplyScalar(.25);
      ruw[i].op.copy(oud[i - 1].op).add(oud[i + 1].op).addScaledVector(oud[i].op, 2).normalize();
    }
  }

  // Gelijk verdelen: precies één punt per meter
  const afstand = [0];
  for (let i = 1; i < ruw.length; i++) afstand.push(afstand[i - 1] + ruw[i].p.distanceTo(ruw[i - 1].p));
  const punten = [], totaal = afstand[afstand.length - 1];
  for (let s = 0, j = 0; s <= totaal; s++) {
    while (j < ruw.length - 2 && afstand[j + 1] < s) j++;
    const t = klem((s - afstand[j]) / (afstand[j + 1] - afstand[j] || 1), 0, 1), a = ruw[j], b = ruw[j + 1];
    punten.push({ p: a.p.clone().lerp(b.p, t), n: a.op.clone().lerp(b.op, t).normalize(), vast: a.vast && b.vast, soort: a.soort });
  }
  punten.forEach((q, i) => {
    const vorige = punten[i - 1], volgende = punten[i + 1];
    const a = vorige && (vorige.vast || !q.vast) ? vorige : q, b = volgende && (volgende.vast || !q.vast) ? volgende : q;
    q.t = b.p.clone().sub(a.p).normalize();
    q.n.addScaledVector(q.t, -q.n.dot(q.t)).normalize();
    q.r = q.t.clone().cross(q.n);
  });
  const naarMeter = i => Math.min(punten.length - 1, Math.round(afstand[Math.min(i, afstand.length - 1)]));

  const uit = { punten, half, kerb: baan.kerb || 0, zwevend: !!baan.begin, boosts: [], poorten: [], finish: punten.length - 40, start: 24 };
  // Extra voor de rally: ondergrond, bochten en publiek per stuk weg
  Object.assign(uit, { merken: [], grond: [], bochten: [], publiek: [] });
  for (const m of merken) {
    const a = naarMeter(m.begin), e = naarMeter(m.eind), midden = Math.round((a + e) / 2), vorige = uit.grond[uit.grond.length - 1];
    uit.merken.push({ b: m.b, van: a, tot: e });
    if (!vorige || (m.b.grond && m.b.grond !== vorige.soort)) { if (vorige) vorige.tot = a; uit.grond.push({ van: a, tot: punten.length - 1, soort: m.b.grond || "beton" }); }
    if (m.b.blok === "bocht") uit.bochten.push({ van: a, tot: e, hoek: m.b.hoek, straal: m.b.straal });
    if (m.b.publiek) uit.publiek.push({ van: Math.max(0, a - 4), tot: Math.min(punten.length - 1, e + 4), bocht: m.b.blok === "bocht" ? m.b.hoek : 0, straal: m.b.straal || 0 });
    if (m.b.boost !== undefined) uit.boosts.push({ van: midden - 7, tot: midden + 7, plek: m.b.boost });
    if (m.b.checkpoint) uit.poorten.push(midden);
    if (m.b.finish) uit.finish = midden;
  }
  return uit;
}

// Een straatcircuit: volgt een vaste lijn punten en maakt er een gesloten ronde van.
// Daar bovenop komen de stunts uit baan.js: bruggen, schuine wanden, loopings en schansen.
function bouwStraat(baan, lijn) {
  const n = lijn.length, ruw = lijn.map(([x, y, z]) => V3(x, y, z)), af = [0], half = baan.breedte / 2, OP = V3(0, 1, 0);
  for (let i = 1; i <= n; i++) af.push(af[i - 1] + ruw[i % n].distanceTo(ruw[i - 1]));
  const N0 = Math.round(af[n]), basis = [];
  for (let s = 0, j = 0; s < N0; s++) { const m = s * af[n] / N0; while (af[j + 1] < m) j++; basis.push(ruw[j].clone().lerp(ruw[(j + 1) % n], (m - af[j]) / (af[j + 1] - af[j] || 1))); }

  // 1. Per meter: hoeveel hoger, hoeveel opzij en hoe schuin
  const loops = baan.loopings || [], punten0 = [];
  // Automatische helling: hoe scherper de bocht, hoe schuiner de weg (autoHelling = het maximum in graden)
  const kantel = basis.map(() => 0);
  if (baan.autoHelling) {
    const k = basis.map((q, s) => { const a = basis[(s + N0 - 8) % N0], b = basis[(s + 8) % N0], h1 = Math.atan2(q.z - a.z, q.x - a.x), h2 = Math.atan2(b.z - q.z, b.x - q.x); return Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1)) / 8; });
    for (let s = 0; s < N0; s++) { let t = 0, g = 0; for (let d = -30; d <= 30; d++) { const w = 1 + Math.cos(Math.PI * d / 31); t += w * klem(k[(s + d + N0) % N0] * 45, -1, 1); g += w; } kantel[s] = t / g * baan.autoHelling * Math.PI / 180; }
  }
  const plateau = (s, van, tot, over) => glad((s - van) / over) * glad((tot - s) / over);
  for (let s = 0; s < N0; s++) {
    const a = basis[(s + N0 - 3) % N0], b = basis[(s + 3) % N0], f = b.clone().sub(a).setY(0).normalize(), r = f.clone().cross(OP);
    let hoog = half * Math.abs(Math.sin(kantel[s])), opzij = 0, schuin = kantel[s], soort = "", vast = true;
    for (const h of baan.bruggen || []) if (s > h.van && s < h.tot) hoog += h.hoog * plateau(s, h.van, h.tot, h.oprit);
    for (const h of baan.wanden || []) if (s > h.van && s < h.tot) { const g = h.helling * Math.PI / 180 * plateau(s, h.van, h.tot, Math.min(70, (h.tot - h.van) / 2)); schuin += g; hoog += half * Math.sin(Math.abs(g)); }
    for (const l of loops) { const d = s - l.op, k = l.zij / 2; if (Math.abs(d) < 75) opzij += d <= 0 ? -k * glad((d + 75) / 65) : k * glad((75 - d) / 65); }
    for (const k of baan.schansen || []) {
      const l = 26, d = s - k.op, top = basis[k.op + l].y + k.hoog, eind = basis[(k.op + l + k.gat) % N0].y;
      if (d >= 0 && d <= l) { hoog += k.hoog * (d / l) ** 1.7; soort = "schans"; }
      if (d > l && d < l + k.gat) { hoog = top + (eind - top) * (d - l) / k.gat - basis[s].y; vast = false; soort = "gat"; }
    }
    const p = basis[s].clone().addScaledVector(r, opzij); p.y += hoog;
    punten0.push({ p, n: OP.clone().multiplyScalar(Math.cos(schuin)).addScaledVector(r, Math.sin(schuin)), vast, soort, bij: s, hoogte: hoog });
    for (const l of loops) if (l.op === s) {                 // de looping zelf: rondje omhoog en opschuiven
      const m = Math.round(2 * Math.PI * l.straal);
      for (let i = 1; i < m; i++) { const h = 2 * Math.PI * i / m, q = p.clone().addScaledVector(f, Math.sin(h) * l.straal).addScaledVector(r, l.zij * glad(i / m)); q.y += l.straal * (1 - Math.cos(h)); punten0.push({ p: q, n: OP.clone().multiplyScalar(Math.cos(h)).addScaledVector(f, -Math.sin(h)), vast: true, soort: "looping", bij: s, hoogte: hoog }); }
    }
  }
  // 2. Overgangen gladder maken (de rand van een schans blijft scherp)
  const M = punten0.length, op = i => punten0[(i + M) % M];
  for (let ronde = 0; ronde < 10; ronde++) {
    const oud = punten0.map(q => ({ p: q.p.clone(), n: q.n.clone() })), o = i => oud[(i + M) % M];
    for (let i = 0; i < M; i++) { if ([-1, 0, 1, 2].some(d => !op(i + d).vast)) continue; punten0[i].p.copy(o(i - 1).p).add(o(i + 1).p).addScaledVector(o(i).p, 2).multiplyScalar(.25); punten0[i].n.copy(o(i - 1).n).add(o(i + 1).n).addScaledVector(o(i).n, 2).normalize(); }
  }
  // 3. Gelijk verdelen: één punt per meter
  const lang = [0]; for (let i = 1; i <= M; i++) lang.push(lang[i - 1] + op(i).p.distanceTo(op(i - 1).p));
  const N = Math.round(lang[M]), ronde = [];
  for (let s = 0, j = 0; s < N; s++) {
    const m = s * lang[M] / N; while (lang[j + 1] < m) j++;
    const t = (m - lang[j]) / (lang[j + 1] - lang[j] || 1), a = op(j), b = op(j + 1);
    ronde.push({ p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), vast: a.vast && b.vast, soort: a.soort, bij: a.bij, hoogte: a.hoogte });
  }
  ronde.forEach((q, i) => {
    const v = ronde[(i + N - 1) % N], w = ronde[(i + 1) % N], a = v.vast || !q.vast ? v : q, b = w.vast || !q.vast ? w : q;
    q.t = b.p.clone().sub(a.p).normalize(); q.n.addScaledVector(q.t, -q.n.dot(q.t)).normalize(); q.r = q.t.clone().cross(q.n);
  });
  const R = baan.rondes || 1, start = 24, punten = Array.from({ length: R * N + 220 }, (_, i) => ronde[i % N]), keer = f => Array.from({ length: R }, (_, k) => f(k * N)).flat();
  const waar = m => ronde.findIndex(q => q.bij >= m);         // van meter op straat naar meter op de baan
  return { punten, half, kerb: baan.kerb || 0, straat: true, waar, rondeLengte: N, rondes: R, start, finish: start + 5 + R * N,
    boosts: keer(o => baan.boosts.map(b => ({ van: waar(b.op) - 7 + o, tot: waar(b.op) + 7 + o, plek: b.plek }))),
    poorten: keer(o => [...(o ? [start + 5 + o] : []), ...baan.checkpoints.map(c => waar(c) + o)]) };
}

// Waar zit punt P langs de baan? Zoekt verder vanaf de vorige plaats s.
const _d = new THREE.Vector3();
function baanOp(route, s, uit) {
  const L = route.punten, i = klem(Math.floor(s), 0, L.length - 2), t = klem(s - i, 0, 1), a = L[i], b = L[i + 1];
  uit.p.copy(a.p).lerp(b.p, t); uit.t.copy(a.t).lerp(b.t, t).normalize(); uit.n.copy(a.n).lerp(b.n, t).normalize(); uit.r.copy(a.r).lerp(b.r, t).normalize();
  uit.vast = a.vast && b.vast; uit.soort = a.soort; return uit;
}
function zoekBaan(route, P, s, uit) {
  for (let k = 0; k < 5; k++) {
    baanOp(route, s, uit);
    const d = _d.copy(P).sub(uit.p).dot(uit.t); s = klem(s + klem(d, -4, 4) * .9, 0, route.punten.length - 1.01);
    if (Math.abs(d) < .01) break;
  }
  baanOp(route, s, uit); return s;
}
