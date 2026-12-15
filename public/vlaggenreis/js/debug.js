// Debugpagina voor de kaart: open de site met ?debug=map
// (a) landcodes uit COUNTRIES die niet als pad bestaan (en geen handmatige stip hebben)
// (b) paden die niet in COUNTRIES staan (gebieden, worden gedimd)
// (c) de zes continentbeelden naast elkaar, met de vakken van alle landen
// (d) knop om alle 197 landen één voor één te tonen op de echte kaart
import { COUNTRIES, mapRegion } from './countries.js';
import { VIEWS, MANUAL_POINTS, SMALL_WORLD_UNITS } from './map.config.js';

export async function runMapDebug(map) {
  await map.ready;
  const codes = new Set(COUNTRIES.map((c) => c.code.toUpperCase()));
  const missing = COUNTRIES.filter((c) => !map.paths[c.code.toUpperCase()]);
  const noDot = missing.filter((c) => !MANUAL_POINTS[c.code.toUpperCase()]);
  const extra = Object.keys(map.paths).filter((id) => !codes.has(id));
  const regions = ['europe', 'northAmerica', 'southAmerica', 'asia', 'africa', 'oceania'];

  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;inset:12px;z-index:999;overflow:auto;background:#f3e8c8;border:3px solid #6b4a2a;border-radius:8px;padding:16px 20px;font:14px/1.4 ui-monospace,monospace;color:#3b2a1a;box-shadow:0 20px 60px rgba(0,0,0,.6)';
  const ok = (b) => (b ? '✅' : '⚠️');
  let html = `<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Kaart-debug</h2>
    <span><button id="dbg-run">▶ Test alle ${COUNTRIES.length} landen</button> <button id="dbg-close">Sluiten</button></span></div>
    <p>${ok(!noDot.length)} <b>(a)</b> Landen zonder pad: ${missing.length ? missing.map((c) => `${c.code.toUpperCase()} ${c.nl}${MANUAL_POINTS[c.code.toUpperCase()] ? ' (stip)' : ' <b style=color:#b3382c>GEEN STIP</b>'}`).join(', ') : 'geen — alle landen staan als pad in world.svg'}</p>
    <p>ℹ️ <b>(b)</b> Paden zonder land in COUNTRIES (${extra.length}, gedimd): ${extra.join(' ')}</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">`;

  for (const r of regions) {
    const vb = map.fit(map.regionBox(r));
    const members = COUNTRIES.filter((c) => mapRegion(c) === r);
    const outside = [], small = [];
    let rects = '';
    for (const c of members) {
      const b = map.countryBox(c.code); if (!b) continue;
      const inside = b[0] >= vb[0] && b[1] >= vb[1] && b[0] + b[2] <= vb[0] + vb[2] && b[1] + b[3] <= vb[1] + vb[3];
      if (!inside) outside.push(c.code.toUpperCase());
      if (b[2] < SMALL_WORLD_UNITS && b[3] < SMALL_WORLD_UNITS) small.push(c.code.toUpperCase());
      rects += `<rect x="${b[0]}" y="${b[1]}" width="${Math.max(b[2], 1.5)}" height="${Math.max(b[3], 1.5)}" fill="none" stroke="${inside ? '#c0392b' : '#2a4d8f'}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    }
    html += `<figure style="margin:0"><svg viewBox="${vb.join(' ')}" preserveAspectRatio="none" style="width:100%;aspect-ratio:363/250;background:#a9cfd1;border:2px solid #6b4a2a;display:block"><use href="#world"/>${rects}</svg>
      <figcaption><b>${r}</b> — viewBox ${vb.map((n) => n.toFixed(0)).join(' ')}${VIEWS[r] ? '' : ' (berekend)'}<br>
      ${ok(!outside.length)} buiten beeld (beeld wordt dan vergroot): ${outside.join(' ') || '—'}<br>
      🔍 vergrootglas: ${small.join(' ') || '—'}</figcaption></figure>`;
  }
  html += '</div><p id="dbg-status"></p>';
  panel.innerHTML = html;
  panel.querySelectorAll('figure svg').forEach((s) => s.classList.add('dbg-map'));
  document.body.appendChild(panel);
  panel.querySelector('#dbg-close').onclick = () => panel.remove();

  panel.querySelector('#dbg-run').onclick = async () => {
    panel.style.inset = 'auto 12px 12px auto'; panel.style.width = '420px'; panel.style.maxHeight = '30vh';
    const status = panel.querySelector('#dbg-status');
    const problems = [];
    for (const c of COUNTRIES) {
      await map.reveal({ code: c.code, label: c.nl });
      map.finish();
      await new Promise((r) => setTimeout(r, 350));
      const visible = map.svg.querySelector('path.target') || map.overlay.querySelector('.pin-dot');
      if (!visible) problems.push(c.code);
      status.textContent = `${c.code.toUpperCase()} ${c.nl} — ${problems.length ? 'problemen: ' + problems.join(' ') : 'alles zichtbaar tot nu toe'}`;
    }
    status.textContent = problems.length ? `Klaar. Niet zichtbaar: ${problems.join(' ')}` : `Klaar: alle ${COUNTRIES.length} landen zichtbaar (land of stip).`;
    console.info('[kaart-debug]', status.textContent);
  };
}
