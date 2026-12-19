// notes.js — alles wat /notes doet in de browser:
// de lijst tonen, filteren op tag, en een note openen in een venster.
// Dark mode zit NIET hier, maar in src/components/home/DarkMode.astro.

// De notes zelf komen uit src/data/notes/posts.json; de pagina zet ze in #notes-data.
const posts = JSON.parse(document.getElementById('notes-data').textContent);
let currentFilter = 'all';

function renderPosts() {
  const list = document.getElementById('nList');
  const filtered = currentFilter === 'all' ? posts : posts.filter(p => p.tags.includes(currentFilter));

  list.innerHTML = filtered.map(p => {
    const hasBody = !!(p.body_en && p.body_en.trim());
    // Elke post is klikbaar. "read more →" hint als er extra body is,
    // anders "expand →" om aan te geven dat er een uitgebreide view is.
    const openHint = hasBody
      ? '<span class="n-open-hint">read more →</span>'
      : '<span class="n-open-hint">expand →</span>';
    return `
    <div class="n-post has-body" data-num="${p.num}">
      <div class="n-num">#${p.num}${p.theme ? `<span class="n-theme">${p.theme}</span>` : ''}</div>
      <div>
        <h2>${p.title_en}${openHint}</h2>
        <p class="snip">${p.snip_en}</p>
        <div class="row">
          ${p.tags.map(t => `<span class="pill">${t}</span>`).join('')}
          <span>${p.readTime} min</span>
        </div>
      </div>
      <div class="date">${p.date_en}</div>
    </div>
  `;
  }).join('');

  document.getElementById('nCount').textContent = filtered.length + (filtered.length === 1 ? ' note' : ' notes');

  // Bind click handlers voor ALLE posts
  document.querySelectorAll('.n-post').forEach(el => {
    el.addEventListener('click', () => {
      const num = el.getAttribute('data-num');
      const post = posts.find(p => p.num === num);
      if (post) openModal(post);
    });
  });
}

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

renderPosts();

document.querySelectorAll('.n-tag').forEach(tag => {
  tag.addEventListener('click', () => {
    document.querySelectorAll('.n-tag').forEach(t => t.classList.remove('active'));
    tag.classList.add('active');
    currentFilter = tag.getAttribute('data-filter');
    renderPosts();
  });
});
