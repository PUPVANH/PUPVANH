// Verborgen effect: klik op het beeldje en de haan verschijnt groot in beeld.
// Beweegt alleen na een klik. Sluiten: klik, Esc of na 5 seconden vanzelf.
import { reducedMotion } from './motion.js';

const SRC = '/vlaggenreis/assets/props/kip.webp';
let open = false, timer = 0;

function close(el) {
  if (!open) return;
  open = false; clearTimeout(timer);
  el.classList.add('out');
  setTimeout(() => el.remove(), reducedMotion() ? 0 : 260);
  document.removeEventListener('keydown', el._esc);
}

function show(src = SRC, cls = '') {
  if (open) return;
  open = true;
  const el = document.createElement('div');
  el.className = 'kip' + (cls ? ' ' + cls : '') + (reducedMotion() ? ' calm' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', cls ? 'Foto' : 'F-CAW-F');
  const img = new Image(); img.src = src; img.alt = cls ? '' : 'F-CAW-F'; img.draggable = false;
  el.appendChild(img);
  el.addEventListener('click', () => close(el));
  el._esc = (e) => { if (e.key === 'Escape') close(el); };
  document.addEventListener('keydown', el._esc);
  document.body.appendChild(el);
  if (!cls) timer = setTimeout(() => close(el), 5000);   // alleen de haan sluit vanzelf
}

// Klik-test op positie: werkt ook als een andere laag visueel overheen ligt.
// - beeldje -> haan; polaroids en de postkaart -> vergroot
const BLOCK = '#passport, .balloon, .toolbar, button, input, a, .more-panel';
function target(e) {
  if (e.target.closest?.(BLOCK)) return null;
  let best = null, bz = -1;
  for (const img of document.querySelectorAll('.prop img')) {
    const f = img.src;
    const kind = /beeldje/.test(f) ? 'kip' : /polaroid-|postkaart-/.test(f) ? 'foto' : null;
    if (!kind) continue;
    const r = img.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
    const z = +(img.parentElement.style.zIndex || 0);
    if (z >= bz) { bz = z; best = { kind, src: f }; }
  }
  return best;
}

export function initKip() {
  if (window.__kipReady) return;
  window.__kipReady = true;
  window.addEventListener('click', (e) => {
    if (open) return;
    const t = target(e); if (!t) return;
    if (t.kind === 'kip') show(); else show(t.src, 'foto');
  }, true);
  window.addEventListener('mousemove', (e) => { if (!open) document.body.style.cursor = target(e) ? 'pointer' : ''; }, { passive: true });
}
