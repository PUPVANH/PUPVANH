{ // menu.js: kies kleur en effect, en open een level in een eigen venster (…/airhockey/spel#nummer-kleur-effect)
  const lees = (k, anders) => { try { return JSON.parse(localStorage.getItem(k)) || anders; } catch { return anders; } }, bewaar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const gewonnen = lees('airhockey-won', []), keuze = lees('airhockey-mallet', {}), $ = id => document.getElementById(id), menu = $('menu'), lijst = $('lijst'); let venster = null;
  if (!COLORS.some(c => c[1] === keuze.kleur)) keuze.kleur = COLORS[0][1]; if (!EFFECTS.some(e => e[0] === keuze.effect)) keuze.effect = 'fire';
  const knop = (tekst, aan, doe) => { const b = document.createElement('button'); b.textContent = tekst; b.setAttribute('aria-pressed', aan); b.onclick = doe; return b; };
  function kiezers() {
    $('kleuren').replaceChildren(...COLORS.map(([n, k]) => { const b = knop('', keuze.kleur === k, () => { keuze.kleur = k; kies('kleuren', n); }); b.ariaLabel = b.title = n; b.style.background = k; return b; }));
    $('effecten').replaceChildren(...EFFECTS.map(([e, n]) => knop(n, keuze.effect === e, () => { keuze.effect = e; deeltjes = []; kies('effecten', n); })));
  }
  function kies(rij, naam) { bewaar('airhockey-mallet', keuze); kiezers(); [...$(rij).children].find(b => (b.title || b.textContent) === naam).focus(); }
  function toon() { lijst.replaceChildren(...LEVELS.map((l, i) => { const b = document.createElement('button'), im = document.createElement('img'), s = document.createElement('span'), n = document.createElement('b'); im.src = '/arcade/airhockey/beeld/' + l.bestand + '.webp'; im.alt = ''; n.textContent = (i + 1) + '. ' + l.naam; s.append(n, 'vs ' + l.tegen.naam); b.append(im, s); if (gewonnen.includes(l.bestand)) { const g = document.createElement('i'); g.textContent = 'Won'; b.append(g); } b.onclick = () => open(i + 1); return b; })); }
  function sluit() { venster?.remove(); venster = null; menu.hidden = false; toon(); }
  function open(n) { venster?.remove(); venster = document.createElement('iframe'); venster.title = LEVELS[n - 1].naam; venster.src = menu.dataset.spel + '#' + n + '-' + keuze.kleur.slice(1) + '-' + keuze.effect; document.body.append(venster); menu.hidden = true; venster.focus(); }
  addEventListener('message', e => { if (!venster || e.source !== venster.contentWindow) return; const { soort, level } = e.data || {}; if (soort === 'menu') sluit(); const l = LEVELS[level - 1]; if (soort === 'gewonnen' && l && !gewonnen.includes(l.bestand)) { gewonnen.push(l.bestand); bewaar('airhockey-won', gewonnen); } if (soort === 'volgende') level < LEVELS.length ? open(level + 1) : sluit(); });
  // het voorbeeld: jouw pusher van bovenaf, met het gekozen effect
  const c = $('proef').getContext('2d'), stil = matchMedia('(prefers-reduced-motion:reduce)').matches; let deeltjes = [], vorig = 0;
  function schijf(r, v) { c.fillStyle = v; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }
  function teken(nu) {
    requestAnimationFrame(teken); if (menu.hidden) return; const dt = Math.min(.05, (nu - vorig) / 1000 || 0), t = nu / 1000, e = keuze.effect; vorig = nu; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 300); c.translate(150, 150);
    const k = e === 'rainbow' && !stil ? `hsl(${t * 80 % 360} 90% 60%)` : keuze.kleur; c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(0, 0, 60, 0, 0, 148); g.addColorStop(0, k); g.addColorStop(1, 'transparent'); c.globalAlpha = e === 'glow' ? .6 + (stil ? 0 : Math.sin(t * 3) * .2) : .3; c.fillStyle = g; c.fillRect(-150, -150, 300, 300); c.globalAlpha = 1;
    const kl = { fire: ['#ff5a1c', '#ff9a2e', '#ffd25a'], ice: ['#bfeaff', '#ffffff'], stars: ['#fff3b0', keuze.kleur], rainbow: [`hsl(${Math.random() * 360} 100% 60%)`] }[e]; if (kl && !stil && Math.random() < .8) { const a = Math.random() * 6.283; deeltjes.push({ x: Math.cos(a) * 82, y: Math.sin(a) * 82, a: Math.cos(a) * (e === 'stars' ? 60 : 26), b: Math.sin(a) * 26 - (e === 'fire' ? 62 : 0), l: 1, r: 5 + Math.random() * 9, k: kl[Math.random() * kl.length | 0] }); }
    deeltjes = deeltjes.filter(d => (d.l -= dt * 1.3) > 0); for (const d of deeltjes) { d.x += d.a * dt; d.y += d.b * dt; c.globalAlpha = d.l; c.fillStyle = d.k; c.beginPath(); c.arc(d.x, d.y, d.r * d.l, 0, 7); c.fill(); }
    if (e === 'lightning') { c.strokeStyle = '#d9f1ff'; c.shadowColor = '#6fc4ff'; c.shadowBlur = 14; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { let a = stil ? i : Math.random() * 6.283; c.globalAlpha = .9; c.beginPath(); for (let j = 0; j < 7; j++) { const r = 92 + (stil ? j % 2 * 22 : Math.random() * 42); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); a += .13; } c.stroke(); } c.shadowBlur = 0; }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const gl = c.createLinearGradient(-60, -80, 60, 80); gl.addColorStop(0, '#ffffffb0'); gl.addColorStop(.4, '#ffffff00'); gl.addColorStop(1, '#0009'); schijf(84, '#0b1420'); schijf(81, k); schijf(81, gl); schijf(64, '#0a121c'); schijf(61, k); schijf(61, '#0008'); schijf(40, k); schijf(40, gl); c.fillStyle = '#ffffffb0'; c.beginPath(); c.ellipse(-13, -16, 11, 7, -.7, 0, 7); c.fill();
  }
  kiezers(); toon(); requestAnimationFrame(teken);
}
