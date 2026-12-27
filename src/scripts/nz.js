// nz.js — wat er beweegt op de homepage van nz.pupvanh.com
// 1. Klok: uur, dag en seizoen in Nieuw-Zeeland
// 2. Elke dag een ander woord en een andere vraag; om de 2 dagen andere grote foto's
// 3. Fotostrook met pijlen
// 4. Postkaart: foto en groet kiezen
// 5. Geïllustreerde kaart schermvullend openen en inzoomen
// De teksten en foto's komen uit src/data/nz/home.json (via <script id="nz-data">).

const NZ = 'Pacific/Auckland';
const data = JSON.parse(document.getElementById('nz-data')?.textContent || '{}');
const $ = (id) => document.getElementById(id);

function delen(tz, d) {
  const p = {};
  new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false })
    .formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  return p;
}

// Dagnummer volgens de Nieuw-Zeelandse kalender: zo wisselt alles om middernacht daar
const nzNu = delen(NZ, new Date());
const dag = Math.floor(Date.UTC(+nzNu.year, +nzNu.month - 1, +nzNu.day) / 86400000);

/* 1. Klok */
function klok() {
  const nu = new Date();
  const nz = delen(NZ, nu);
  const hier = delen(Intl.DateTimeFormat().resolvedOptions().timeZone, nu);
  const maand = +nz.month, uur = +nz.hour % 24;
  const seizoen = [12, 1, 2].includes(maand) ? 'Summer' : [3, 4, 5].includes(maand) ? 'Autumn' : [6, 7, 8].includes(maand) ? 'Winter' : 'Spring';
  const nzDag = nz.year + nz.month + nz.day, hierDag = hier.year + hier.month + hier.day;
  $('nz-uur').textContent = new Intl.DateTimeFormat('en-NZ', { timeZone: NZ, hour: 'numeric', minute: '2-digit' }).format(nu);
  $('nz-dag').textContent = new Intl.DateTimeFormat('en-NZ', { timeZone: NZ, weekday: 'long', day: 'numeric', month: 'long' }).format(nu);
  $('nz-seizoen').textContent = seizoen + ' in New Zealand';
  $('nz-zon').textContent = uur >= 6 && uur < 20 ? 'The sun is up' : 'Night has fallen';
  $('nz-noot').textContent = nzDag > hierDag ? 'Already tomorrow there.' : nzDag < hierDag ? 'Still yesterday there.' : '';
}
if ($('nz-uur')) { klok(); setInterval(klok, 30000); }

/* 2a. Grote foto's: om de 2 dagen de volgende uit de lijst */
const slot = Math.floor(dag / 2);
const gekozen = [];
for (const [naam, lijst] of [['hoofd', data.hoofdfotos], ['pano', data.panoramas], ['slot', data.slotfotos]]) {
  if (!lijst?.length) continue;
  // Nooit twee keer dezelfde foto op één dag: is hij al gebruikt, neem dan de volgende
  let n = slot % lijst.length;
  for (let t = 0; t < lijst.length && gekozen.includes(lijst[n].src); t++) n = (n + 1) % lijst.length;
  const f = lijst[n];
  gekozen.push(f.src);
  const img = document.querySelector(`[data-foto="${naam}"]`);
  if (img && !img.src.endsWith(f.src)) {
    img.src = f.src; img.alt = f.alt; img.width = f.breedte; img.height = f.hoogte;
  }
  const c = document.querySelector(`[data-credit-voor="${naam}"]`);
  if (c) {
    c.querySelector('[data-plaats]').textContent = f.plaats + ' · ';
    const a = c.querySelector('[data-link]'); a.href = f.link; a.textContent = f.fotograaf;
  }
}

/* 2b. Woord van de dag */
if (data.woorden?.length && $('nz-woord')) {
  const w = data.woorden[dag % data.woorden.length];
  $('nz-woord').textContent = w.woord; $('nz-betekenis').textContent = w.betekenis; $('nz-gebruik').textContent = w.gebruik;
}

/* 2c. Vraag van de dag */
if (data.vragen?.length && $('nz-vraag')) {
  const v = data.vragen[dag % data.vragen.length];
  $('nz-vraag').textContent = v.vraag;
  const vak = $('nz-antwoorden');
  vak.innerHTML = '';
  v.antwoorden.forEach((tekst, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = tekst;
    b.addEventListener('click', () => {
      if (vak.dataset.klaar) return;
      vak.dataset.klaar = '1';
      vak.children[v.juist].classList.add('juist');
      if (i !== v.juist) b.classList.add('fout');
      $('nz-uitslag').innerHTML = `<strong>${i === v.juist ? 'Correct!' : 'Not quite.'}</strong> ${v.weetje} <span style="color:#4D524E">A new question tomorrow.</span>`;
    });
    vak.appendChild(b);
  });
}

/* 3. Fotostrook: elke dag een andere eerste foto, pijlen schuiven verder */
const baan = $('nz-strook');
if (baan) {
  const fotos = [...baan.children];
  const start = dag % fotos.length;
  fotos.slice(0, start).forEach((f) => baan.appendChild(f));
  const terug = $('nz-strook-terug'), verder = $('nz-strook-verder');
  const pijlen = () => {
    terug.disabled = baan.scrollLeft < 8;
    verder.disabled = baan.scrollLeft + baan.clientWidth > baan.scrollWidth - 8;
  };
  terug.addEventListener('click', () => baan.scrollBy({ left: -baan.clientWidth * 0.8 }));
  verder.addEventListener('click', () => baan.scrollBy({ left: baan.clientWidth * 0.8 }));
  baan.addEventListener('scroll', pijlen, { passive: true });
  pijlen();
}

/* 4. Postkaart */
if ($('nz-kaartjes')) {
  const kies = (groep, i) => [...groep.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  $('nz-kaartjes').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const f = data.kaartjes[+b.dataset.i];
    kies($('nz-kaartjes'), +b.dataset.i);
    $('nz-kaart-foto').src = f.src; $('nz-kaart-foto').alt = f.alt;
    $('nz-kaart-beeld').style.setProperty('--ratio', `${f.breedte}/${f.hoogte}`);
    $('nz-kaart-plaats').textContent = f.plaats; $('nz-kaart-fotograaf').textContent = f.fotograaf;
  });
  $('nz-groeten').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const g = data.groeten[+b.dataset.i];
    kies($('nz-groeten'), +b.dataset.i);
    $('nz-kaart-woord').textContent = g.woord; $('nz-kaart-groet').textContent = g.woord; $('nz-kaart-betekenis').textContent = g.betekenis;
  });
}

/* 5. Kaart schermvullend en inzoomen */
const zoom = $('nz-zoom');
if (zoom) {
  const open = $('nz-kaart-open');
  const sluit = () => { zoom.hidden = true; zoom.classList.remove('ingezoomd'); document.body.style.overflow = ''; open.focus(); };
  open.addEventListener('click', () => { zoom.hidden = false; document.body.style.overflow = 'hidden'; $('nz-zoom-sluit').focus(); });
  $('nz-zoom-sluit').addEventListener('click', sluit);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !zoom.hidden) sluit(); });
  $('nz-zoom-beeld').addEventListener('click', (e) => {
    const aan = zoom.classList.toggle('ingezoomd');
    $('nz-zoom-hint').textContent = aan ? 'Drag or scroll to look around · tap to zoom out' : 'Tap the map to zoom in';
    if (aan) {
      // Inzoomen op de plek waar je tikte
      const r = e.target.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      requestAnimationFrame(() => {
        zoom.scrollLeft = fx * zoom.scrollWidth - zoom.clientWidth / 2;
        zoom.scrollTop = fy * zoom.scrollHeight - zoom.clientHeight / 2;
      });
    }
  });
}
