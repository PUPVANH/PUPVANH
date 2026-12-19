// jpg.js — alles wat /jpg doet in de browser:
// filteren per land, de grote fotoweergave (lightbox) en links naar één foto.
// Dark mode zit NIET hier, maar in src/components/home/DarkMode.astro.

// De foto's komen uit src/photos/ (via src/lib/jpg.ts); de pagina zet de lijst in #jpg-data.
const photos = JSON.parse(document.getElementById('jpg-data').textContent);

// Filter chips
function applyFilter(f) {
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
  document.querySelector(`.chip[data-filter="${f}"]`)?.classList.add('on');
  document.querySelectorAll('.photo').forEach(p => {
    if (f === 'all' || p.dataset.place === f) p.classList.remove('hidden');
    else p.classList.add('hidden');
  });
}
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => applyFilter(chip.dataset.filter));
});

// Lightbox
let cur = 0;
function openLb(i) {
  cur = i; renderLb();
  document.getElementById('lb').classList.add('on');
  document.body.style.overflow = 'hidden';
}
function closeLb() {
  document.getElementById('lb').classList.remove('on');
  if (location.hash) history.replaceState(null, '', location.pathname);
  document.body.style.overflow = '';
}
function prevLb() { cur = (cur - 1 + photos.length) % photos.length; renderLb(); }
function nextLb() { cur = (cur + 1) % photos.length; renderLb(); }
function renderLb() {
  const p = photos[cur];
  document.getElementById('lb-img').src = p.src;
  document.getElementById('lb-t').textContent = p.title;
  document.getElementById('lb-m').textContent = p.loc + ' · ' + p.date + '  ·  ' + (cur+1) + ' / ' + photos.length;
  // Adres toont de open foto, zodat je de link kan delen
  history.replaceState(null, '', '#' + p.slug);
}
document.querySelectorAll('.photo').forEach(el => {
  el.addEventListener('click', () => openLb(parseInt(el.dataset.idx)));
});
document.querySelector('[data-lb-close]').addEventListener('click', closeLb);
document.querySelector('[data-lb-prev]').addEventListener('click', prevLb);
document.querySelector('[data-lb-next]').addEventListener('click', nextLb);
// Link naar één foto (bv. pupvanh.com/jpg#along-the-somme) opent meteen die foto
function openFromHash() {
  const slug = decodeURIComponent(location.hash.slice(1));
  const i = photos.findIndex(p => p.slug === slug);
  if (i >= 0) openLb(i);
}
openFromHash();
window.addEventListener('hashchange', openFromHash);

document.addEventListener('keydown', e => {
  if (!document.getElementById('lb').classList.contains('on')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') prevLb();
  if (e.key === 'ArrowRight') nextLb();
});
