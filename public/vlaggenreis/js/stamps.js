// Stempels als inline SVG (tekst is dynamisch). De "inkt" komt van het gedeelde filter #ink.
import { t, getLang } from './i18n.js';
import { reducedMotion, rand } from './motion.js';
import { sound } from './sound.js';

const COLORS = { correct: '#2e7d4f', wrong: '#b3382c', skip: '#2a4d8f' };
let uid = 0;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function stampDate(d = new Date()) {
  const months = t('months');
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/** stampSVG({ status: 'correct'|'wrong'|'skip', land, datum }) → SVG-tekst */
export function stampSVG({ status, land = '', datum = stampDate() }) {
  const c = COLORS[status];
  if (status === 'correct') {
    const id = `s${++uid}`;
    // Lange landnamen krijgen een kleiner lettertype zodat ze op de boog passen.
    const bottom = `${land} · ${datum}`.toUpperCase();
    const fs = bottom.length > 30 ? 8 : bottom.length > 24 ? 9.5 : 11;
    return `<svg viewBox="0 0 160 160" width="160" height="160" aria-hidden="true">
 <defs>
  <path id="${id}T" d="M 22 80 A 58 58 0 0 1 138 80"/>
  <path id="${id}B" d="M 16 80 A 64 64 0 0 0 144 80"/>
 </defs>
 <g filter="url(#ink)" fill="none" stroke="${c}" stroke-width="3">
  <circle cx="80" cy="80" r="74"/><circle cx="80" cy="80" r="52" stroke-width="2"/>
  <path d="M44 62 H116 M44 100 H116" stroke-width="2"/>
  <g fill="${c}" stroke="none" font-family="Cinzel,serif" font-weight="800">
   <text font-size="13" letter-spacing="3"><textPath href="#${id}T" startOffset="50%" text-anchor="middle">${esc(t('stamp_brand'))}</textPath></text>
   <text font-size="${fs}" letter-spacing="2"><textPath href="#${id}B" startOffset="50%" text-anchor="middle">${esc(bottom)}</textPath></text>
   <text x="80" y="89" font-size="${getLang() === 'en' ? 21 : 27}" text-anchor="middle" letter-spacing="2">${esc(t('stamp_correct'))}</text>
  </g>
 </g>
</svg>`;
  }
  if (status === 'wrong') {
    return `<svg viewBox="0 0 240 120" width="240" height="120" aria-hidden="true">
 <g filter="url(#ink)" fill="none" stroke="${c}">
  <rect x="6" y="6" width="228" height="108" rx="6" stroke-width="5"/>
  <rect x="15" y="15" width="210" height="90" rx="3" stroke-width="2"/>
  <g fill="${c}" stroke="none" font-family="Cinzel,serif" font-weight="800" text-anchor="middle">
   <text x="120" y="66" font-size="${getLang() === 'en' ? 40 : 46}" letter-spacing="6">${esc(t('stamp_wrong'))}</text>
   <text x="120" y="92" font-size="12" letter-spacing="3">${esc(t('stamp_wrong_sub'))}</text>
  </g>
 </g>
</svg>`;
  }
  return `<svg viewBox="0 0 240 120" width="240" height="120" aria-hidden="true">
 <g filter="url(#ink)" fill="none" stroke="${c}">
  <rect x="6" y="6" width="228" height="108" rx="54" stroke-width="5"/>
  <rect x="15" y="15" width="210" height="90" rx="45" stroke-width="2"/>
  <g fill="${c}" stroke="none" font-family="Cinzel,serif" font-weight="800" text-anchor="middle">
   <text x="120" y="66" font-size="26" letter-spacing="3">${esc(t('stamp_skip'))}</text>
   <text x="120" y="88" font-size="12" letter-spacing="3">${esc(t('stamp_skip_sub'))}</text>
  </g>
 </g>
</svg>`;
}

/** Kleine stempel voor het eindoverzicht (alleen vorm en kleur). */
export function miniStampSVG(status) {
  const c = COLORS[status];
  if (status === 'correct') {
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><g filter="url(#ink)" fill="none" stroke="${c}" stroke-width="3.5"><circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="18" stroke-width="2"/><path d="M20 31 l7 7 l13 -15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  }
  const rx = status === 'skip' ? 20 : 4;
  return `<svg viewBox="0 0 80 44" aria-hidden="true"><g filter="url(#ink)" fill="none" stroke="${c}" stroke-width="3.5"><rect x="3" y="3" width="74" height="38" rx="${rx}"/><path d="${status === 'skip' ? 'M28 22 h24 M44 15 l8 7 l-8 7' : 'M31 13 l18 18 M49 13 l-18 18'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
}

/**
 * Zet een stempel op de pasfoto en speel de stempelbeweging (±650 ms).
 * page = element dat bij de inslag trilt; passport = element dat "hapt" bij een fout.
 * Geeft { finish() } terug om alles direct naar de eindtoestand te brengen.
 */
export function playStamp({ photo, page, passport, status, land }) {
  const round = status === 'correct';
  const el = document.createElement('div');
  el.className = 'stamp' + (round ? '' : ' rect');
  el.style.color = COLORS[status];
  el.setAttribute('aria-hidden', 'true');
  const w = round ? 160 : 240, h = round ? 160 : 120;
  el.style.width = w + 'px'; el.style.height = h + 'px';
  el.style.right = (round ? -58 : -92) + 'px';
  el.style.bottom = (round ? -62 : -46) + 'px';
  el.innerHTML = stampSVG({ status, land }) + '<span class="stamp-ring"></span>';
  photo.appendChild(el);

  const rot = status === 'correct' ? -rand(8, 16) : status === 'wrong' ? rand(5, 9) : -rand(3, 8);
  const ox = rand(-8, 8), oy = rand(-8, 8), op = rand(0.86, 0.95);
  const rest = `translate(${ox}px, ${oy}px) rotate(${rot}deg)`;
  const anims = [];
  const run = (target, frames, opts) => { const a = target.animate(frames, { fill: 'both', ...opts }); anims.push(a); return a; };

  if (reducedMotion()) {
    el.style.transform = rest; el.style.opacity = op;
    sound.thump();
    return { el, finish() {} };
  }

  // 1–4: vallen (0–360 ms), inslag, verzwaring (360–520 ms)
  const T = 650, hit = 360 / T;
  run(el, [
    { offset: 0, opacity: 0, transform: `translate(${ox}px, ${oy - 60}px) rotate(${rot + 20}deg) scale(2.6)`, easing: 'ease-in' },
    { offset: hit - 0.001, opacity: 0.08, transform: `translate(${ox}px, ${oy - 6}px) rotate(${rot + 2}deg) scale(1.25)` },
    { offset: hit, opacity: 1, transform: `${rest} scale(1)` },
    { offset: 0.66, opacity: 1, transform: `${rest} scale(.94)` },
    { offset: 0.74, opacity: 1, transform: `${rest} scale(1.03)` },
    { offset: 0.8, opacity: 1, transform: `${rest} scale(1)` },
    { offset: 1, opacity: op, transform: `${rest} scale(1)` },
  ], { duration: T });

  // inktplof: ring die uitdijt en vervaagt
  const ring = el.querySelector('.stamp-ring');
  run(ring, [{ transform: 'scale(.8)', opacity: 0.35 }, { transform: 'scale(1.35)', opacity: 0 }],
    { duration: 250, delay: 360, easing: 'ease-out' });

  // inktspatjes bij juist
  if (round) {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const d = document.createElement('span');
      d.className = 'stamp-dot';
      const a = Math.random() * Math.PI * 2, r = rand(84, 104), s = rand(0.45, 1.2);
      d.style.left = (80 + Math.cos(a) * r - 3.5) + 'px';
      d.style.top = (80 + Math.sin(a) * r - 3.5) + 'px';
      el.appendChild(d);
      run(d, [{ opacity: 0, transform: `scale(0)` }, { opacity: 0.8, transform: `scale(${s * 1.4})` }, { opacity: 0.7, transform: `scale(${s})` }],
        { duration: 220, delay: 360, easing: 'ease-out' });
    }
  }

  // pagina trilt (omlaag) of schudt (fout), paspoort hapt bij een fout
  if (status === 'wrong') {
    run(page, [
      { transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' },
      { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' },
    ], { duration: 240, delay: 360, fill: 'none' });
    if (passport) run(passport.querySelector('.passport-img'), [{ scale: 1 }, { scale: 0.992 }, { scale: 1 }], { duration: 200, delay: 360, fill: 'none' });
  } else {
    run(page, [{ transform: 'translateY(0)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0)' }],
      { duration: 120, delay: 360, fill: 'none', easing: 'ease-out' });
  }

  const thump = setTimeout(() => sound.thump(), 360);
  return {
    el,
    finish() {
      clearTimeout(thump);
      anims.forEach((a) => { try { a.finish(); } catch { /* al klaar */ } });
    },
  };
}
