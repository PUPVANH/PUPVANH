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

// Het beeldje wordt gezocht via een klik-test op positie, zodat het ook werkt
// als een andere laag (paspoort, uitlegger) er visueel overheen ligt.
export function initKip() {
  if (window.__kipReady) return;
  const find = () => [...document.querySelectorAll('.prop img')].find((i) => /beeldje/.test(i.src));
  const hit = (e) => {
    const img = find(); if (!img) return false;
    const r = img.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  };
  window.__kipReady = true;
  window.addEventListener('click', (e) => { if (!open && hit(e)) show(); }, true);
  window.addEventListener('mousemove', (e) => { if (!open) document.body.style.cursor = hit(e) ? 'pointer' : ''; }, { passive: true });
}
