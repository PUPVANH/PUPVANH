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

function show() {
  if (open) return;
  open = true;
  const el = document.createElement('div');
  el.className = 'kip' + (reducedMotion() ? ' calm' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'F-CAW-F');
  const img = new Image(); img.src = SRC; img.alt = 'F-CAW-F'; img.draggable = false;
  el.appendChild(img);
  el.addEventListener('click', () => close(el));
  el._esc = (e) => { if (e.key === 'Escape') close(el); };
  document.addEventListener('keydown', el._esc);
  document.body.appendChild(el);
  timer = setTimeout(() => close(el), 5000);
}

// Zoekt het beeldje tussen de props en maakt het klikbaar.
export function initKip() {
  const img = [...document.querySelectorAll('.prop img')].find((i) => /beeldje/.test(i.src));
  const prop = img?.parentElement;
  if (!prop || prop.dataset.kip) return;
  prop.dataset.kip = '1';
  Object.assign(prop.style, { pointerEvents: 'auto', cursor: 'pointer' });
  prop.setAttribute('role', 'button'); prop.setAttribute('tabindex', '0'); prop.setAttribute('aria-label', 'Beeldje');
  prop.addEventListener('click', show);
  prop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
}
