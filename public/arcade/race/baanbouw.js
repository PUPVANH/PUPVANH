// ============================================================
//  VAN BLOKKEN NAAR BAAN
//  Zet de lijst uit baan.js om in een punt per meter, met richting,
//  "boven" en "rechts". Het rijden en het tekenen gebruiken die punten.
// ============================================================
"use strict";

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
        // Zwevende baan: kantelt om haar midden en geleidelijk, zodat je geen bult voelt
        const over = baan.begin ? Math.min(.5, 70 / n) : 1 / 3.2, schuin = (b.helling || 0) * Math.PI / 180 * glad(t / over) * glad((1 - t) / over);
        q.y = y0 + dy * (baan.begin ? t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) : glad(t)) + (baan.begin ? 0 : half * Math.sin(schuin));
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
    if (b.blok === "kurkentrekker") {
      const f = vooruit(koers), zij = naarRechts(koers), n = b.lengte, R = 5;   // R = afstand tot de draai-as
      for (let i = 0; i < n; i++) {
        const h = 2 * Math.PI * (i / n - Math.sin(2 * Math.PI * i / n) / (2 * Math.PI)), op = V3(0, Math.cos(h), 0).addScaledVector(zij, Math.sin(h));
        const q = p.clone().addScaledVector(f, i).addScaledVector(op, -R); q.y += R; zet(q, op, true, "looping");
      }
      p.addScaledVector(f, n);
    }
    if (b.blok === "schans") {
      const f = vooruit(koers), l = 30, gat = b.gat, val = b.val || 0;
      for (let i = 0; i <= l; i++) { const q = p.clone().addScaledVector(f, i); q.y += b.hoog * (i / l) ** 1.7; zet(q, V3(0, 1, 0), true, "schans"); }
      for (let i = 1; i < gat; i++) { const q = p.clone().addScaledVector(f, l + i); q.y += b.hoog - (b.hoog + val) * i / gat; zet(q, V3(0, 1, 0), false, "gat"); }
      p.addScaledVector(f, l + gat); p.y -= val;
    }
    merken.push({ b, begin, eind: ruw.length });
  }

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

  const uit = { punten, half, zwevend: !!baan.begin, boosts: [], poorten: [], finish: punten.length - 40, start: 24 };
  for (const m of merken) {
    const a = naarMeter(m.begin), e = naarMeter(m.eind), midden = Math.round((a + e) / 2);
    if (m.b.boost !== undefined) uit.boosts.push({ van: midden - 7, tot: midden + 7, plek: m.b.boost });
    if (m.b.checkpoint) uit.poorten.push(midden);
    if (m.b.finish) uit.finish = midden;
  }
  return uit;
}

// Een straatcircuit: volgt een vaste lijn punten en maakt er een gesloten ronde van
function bouwStraat(baan, lijn) {
  const n = lijn.length, ruw = lijn.map(([x, y, z]) => V3(x, y, z)), af = [0];
  for (let i = 1; i <= n; i++) af.push(af[i - 1] + ruw[i % n].distanceTo(ruw[i - 1]));
  const N = Math.round(af[n]), ronde = [];
  for (let s = 0, j = 0; s < N; s++) {
    const m = s * af[n] / N; while (af[j + 1] < m) j++;
    ronde.push({ p: ruw[j].clone().lerp(ruw[(j + 1) % n], (m - af[j]) / (af[j + 1] - af[j] || 1)), vast: true, soort: "" });
  }
  for (const b of baan.schansen || []) {
    const l = 26, top = ronde[b.op + l].p.y + b.hoog, eind = ronde[(b.op + l + b.gat) % N].p.y;
    for (let i = 0; i <= l; i++) { ronde[b.op + i].p.y += b.hoog * (i / l) ** 1.7; ronde[b.op + i].soort = "schans"; }
    for (let i = 1; i < b.gat; i++) Object.assign(ronde[b.op + l + i], { vast: false, soort: "gat" }).p.y = top + (eind - top) * i / b.gat;
  }
  ronde.forEach((q, i) => {
    const v = ronde[(i + N - 1) % N], w = ronde[(i + 1) % N], a = v.vast || !q.vast ? v : q, b = w.vast || !q.vast ? w : q;
    q.t = b.p.clone().sub(a.p).normalize(); q.n = V3(0, 1, 0).addScaledVector(q.t, -q.t.y).normalize(); q.r = q.t.clone().cross(q.n);
  });
  const R = baan.rondes || 1, start = 24, punten = Array.from({ length: R * N + 220 }, (_, i) => ronde[i % N]), keer = f => Array.from({ length: R }, (_, k) => f(k * N)).flat();
  return { punten, half: baan.breedte / 2, straat: true, rondeLengte: N, rondes: R, start, finish: start + 5 + R * N,
    boosts: keer(o => baan.boosts.map(b => ({ van: b.op - 7 + o, tot: b.op + 7 + o, plek: b.plek }))),
    poorten: keer(o => [...(o ? [start + 5 + o] : []), ...baan.checkpoints.map(c => c + o)]) };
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
