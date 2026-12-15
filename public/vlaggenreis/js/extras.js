// Extra effecten na een antwoord:
//  - antwoord "Australië"  -> DO NOT ENTER-stempel over het hele paspoort
//  - Nieuw-Zeeland (juist of fout) -> het scherm vol Nieuw-Zeelandse ansichtkaarten, als op tafel gesmeten
import { reducedMotion } from './motion.js';
import { sound } from './sound.js';

const NZ_COUNT = 27;
const NZ = Array.from({ length: NZ_COUNT }, (_, i) => `/vlaggenreis/assets/nz/nz-${String(i + 1).padStart(2, '0')}.webp`);
let timers = [], nzEl = null, stampEl = null;

export function preloadExtras() {
  const go = () => NZ.forEach((src) => { const i = new Image(); i.decoding = 'async'; i.src = src; });
  (window.requestIdleCallback || ((f) => setTimeout(f, 4000)))(go);
}

const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); };

// ---------- DO NOT ENTER ----------
function doNotEnter(passport) {
  const el = document.createElement('div');
  el.className = 'dne';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
    <g class="dne-art" filter="url(#ink)" fill="none" stroke="#b3382c" transform="translate(500 320) scale(.86) rotate(-11) translate(-500 -320)">
      <rect x="40" y="40" width="920" height="560" rx="46" stroke-width="26"/>
      <rect x="82" y="82" width="836" height="476" rx="26" stroke-width="8"/>
      <g fill="#b3382c" stroke="none" font-family="Cinzel, 'Times New Roman', serif" font-weight="800" text-anchor="middle">
        <text x="500" y="290" font-size="178" letter-spacing="4">DO NOT</text>
        <text x="500" y="488" font-size="178" letter-spacing="4">ENTER</text>
      </g>
    </g></svg>`;
  passport.appendChild(el);
  stampEl = el;
  if (reducedMotion()) { el.classList.add('in'); return; }
  requestAnimationFrame(() => el.classList.add('hit'));
  later(() => sound.boom?.(), 230);
}

// ---------- Nieuw-Zeeland ----------
function fillNZ(lang) {
  if (nzEl) return;
  const el = document.createElement('div');
  el.className = 'nzfill';
  el.style.background = 'rgba(20,10,4,.12)';   // geen eigen tafel: je ziet gewoon de pagina eronder (ook als een oude CSS in de cache zit)
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', lang === 'en' ? 'New Zealand' : 'Nieuw-Zeeland');
  // Elke keer een andere selectie, alsof ze op de tafel gesmeten zijn: groot, schuin en overlappend.
  const shuffled = NZ.map((src) => ({ src, k: Math.random() })).sort((x, y) => x.k - y.k).map((x) => x.src);
  const small = innerWidth < 900;
  const cols = small ? 3 : 6, rows = small ? 8 : 4;
  const picks = shuffled.slice(0, cols * rows);
  const cw = 100 / cols, ch = 100 / rows;
  const slots = picks.map((_, i) => i).sort(() => Math.random() - 0.5);   // volgorde van binnenkomst
  picks.forEach((src, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const img = new Image(); img.src = src; img.alt = ''; img.draggable = false; img.decoding = 'async';
    const rot = (Math.random() * 24 - 12).toFixed(1);
    const jx = (Math.random() - 0.5) * cw * 0.4, jy = (Math.random() - 0.5) * ch * 0.4;
    img.style.left = (col * cw + cw / 2 + jx) + '%';
    img.style.top = (row * ch + ch / 2 + jy) + '%';
    img.style.setProperty('--w', (cw * 1.3) + 'vw');
    img.style.setProperty('--h', (ch * 1.3) + 'vh');
    img.style.setProperty('--r', rot + 'deg');
    img.style.zIndex = String(1 + slots.indexOf(i));
    img.style.animationDelay = reduce() ? '0ms' : (slots.indexOf(i) * 90) + 'ms';
    el.appendChild(img);
  });
  const label = document.createElement('div');
  label.className = 'nz-label';
  label.innerHTML = `<b>${lang === 'en' ? 'New Zealand' : 'Nieuw-Zeeland'}</b><span>Aotearoa</span>`;
  label.style.animationDelay = reduce() ? '0ms' : (picks.length * 90 + 150) + 'ms';
  el.appendChild(label);
  const close = () => closeNZ();
  el.addEventListener('click', close);
  el._esc = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', el._esc);
  document.body.appendChild(el);
  nzEl = el;
  later(close, 12000);
}
const reduce = () => reducedMotion();

export function closeNZ() {
  const el = nzEl; if (!el) return;
  nzEl = null;
  document.removeEventListener('keydown', el._esc);
  el.classList.add('out');
  setTimeout(() => el.remove(), reduce() ? 0 : 400);
}

export function clearExtras() {
  timers.forEach(clearTimeout); timers = [];
  closeNZ();
  if (stampEl) { stampEl.remove(); stampEl = null; }
}

/** Aanroepen vlak na het beoordelen van een antwoord. typedCode = land dat de speler intypte (of null). */
export function answerExtras({ c, correct, typedCode, passport, lang, skip }) {
  clearExtras();
  if (typedCode === 'au' || (correct && c.code === 'au')) {
    later(() => doNotEnter(passport), reduce() ? 0 : 500);
  }
  if (!skip && c.code === 'nz') later(() => fillNZ(lang), reduce() ? 0 : 1600);
}
