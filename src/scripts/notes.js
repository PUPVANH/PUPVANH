// notes.js — alles wat /notes doet in de browser:
// filteren op tag, en een note openen in een venster.
// Dark mode zit NIET hier, maar in src/components/home/DarkMode.astro.

// De notes zelf komen uit src/data/notes/posts.json; de pagina zet ze in #notes-data.
const posts = JSON.parse(document.getElementById('notes-data').textContent);
// Filteren: de notes staan al in de HTML; hier tonen of verbergen we ze enkel.
function filterPosts(filter) {
  const items = [...document.querySelectorAll('.n-post')];
  let zichtbaar = 0;
  let laatste = null;
  items.forEach(el => {
    const tags = (el.dataset.tags || '').split(' ');
    const toon = filter === 'all' || tags.includes(filter);
    el.hidden = !toon;
    el.classList.remove('laatste');
    if (toon) { zichtbaar++; laatste = el; }
  });
  if (laatste) laatste.classList.add('laatste'); // geen streep onder de laatste zichtbare note
  document.getElementById('nCount').textContent = zichtbaar + (zichtbaar === 1 ? ' note' : ' notes');
}

// Een note openen (klik, of Enter/spatie met het toetsenbord)
document.querySelectorAll('.n-post').forEach(el => {
  const open = () => {
    const post = posts.find(p => p.num === el.dataset.num);
    if (post) openModal(post);
  };
  el.addEventListener('click', open);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});

function openModal(p) {
  document.getElementById('nModalNum').textContent = p.theme ? ('#' + p.num + ' · ' + p.theme) : ('#' + p.num);
  document.getElementById('nModalDate').textContent = p.date_en;
  document.getElementById('nModalRead').textContent = p.readTime + ' min';
  document.getElementById('nModalTitle').innerHTML = p.title_en;
  document.getElementById('nModalSnip').textContent = p.snip_en;
  document.getElementById('nModalTags').innerHTML = p.tags.map(t => `<span class="pill">${t}</span>`).join('');
  document.getElementById('nModalBody').innerHTML = p.body_en || '';

  const modal = document.getElementById('nModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('n-modal-open');
}

function closeModal() {
  const modal = document.getElementById('nModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('n-modal-open');
}

// Close via [data-close] elementen (overlay + × knop)
document.querySelectorAll('#nModal [data-close]').forEach(el => {
  el.addEventListener('click', closeModal);
});

// Close via Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.getElementById('nModal').classList.contains('open')) {
    closeModal();
  }
});

document.querySelectorAll('.n-tag').forEach(tag => {
  tag.addEventListener('click', () => {
    document.querySelectorAll('.n-tag').forEach(t => t.classList.remove('active'));
    tag.classList.add('active');
    filterPosts(tag.getAttribute('data-filter'));
  });
});
