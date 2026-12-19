// bookmarks.js — alles wat /bookmarks doet in de browser:
// filteren op thema en een bookmark openen in een venster.
// Dark mode zit NIET hier, maar in src/components/home/DarkMode.astro.

const filterPills = document.querySelectorAll('.filter-pill');
const allCards = document.querySelectorAll('.card');
filterPills.forEach(pill => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.filter;
    filterPills.forEach(p => p.classList.toggle('active', p === pill));
    allCards.forEach(card => {
      const show = filter === 'all' || card.dataset.theme === filter;
      card.classList.toggle('hidden', !show);
    });
  });
});

const overlay = document.getElementById('modal-overlay');
const modals = document.querySelectorAll('.modal');

function openModal(id) {
  modals.forEach(m => m.classList.toggle('active', m.dataset.id === String(id)));
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  const active = document.querySelector('.modal.active');
  if (active) active.scrollTop = 0;
  overlay.scrollTop = 0;
}
function closeModal() {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => modals.forEach(m => m.classList.remove('active')), 200);
}

document.querySelectorAll('[data-modal]').forEach(el => {
  el.addEventListener('click', e => {
    if (e.target.closest('[data-nomodal]')) return;
    openModal(el.dataset.modal);
  });
  el.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-nomodal]')) {
      e.preventDefault();
      openModal(el.dataset.modal);
    }
  });
});
document.querySelectorAll('[data-nomodal]').forEach(el => {
  el.addEventListener('click', e => e.stopPropagation());
});
document.querySelectorAll('.modal-close').forEach(btn => btn.addEventListener('click', closeModal));
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
