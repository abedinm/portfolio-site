(async () => {
  const data = await fetch('./projects.json').then(r => r.json());
  const $ = (sel) => document.querySelector(sel);

  $('#person-name').textContent = data.person.name;
  $('#person-tagline').textContent = data.person.tagline;

  // Social
  const social = $('#social');
  for (const [label, href] of Object.entries(data.person.social)) {
    if (!href) continue;
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = label;
    social.appendChild(a);
  }
  if (data.person.email) {
    const a = document.createElement('a');
    a.href = `mailto:${data.person.email}`;
    a.textContent = 'email';
    social.appendChild(a);
  }

  // Filter chips
  const filterBar = $('#filter-bar');
  data.categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.dataset.cat = cat.id;
    btn.textContent = cat.label;
    btn.title = cat.subtitle;
    filterBar.appendChild(btn);
  });

  // Cards
  const grid = $('#grid');
  function render(filter) {
    grid.innerHTML = '';
    const items = filter === 'all'
      ? data.projects
      : data.projects.filter(p => p.category === filter);
    // Sort: highlights first, then alphabetical
    items.sort((a, b) => {
      if (a.highlight && !b.highlight) return -1;
      if (!a.highlight && b.highlight) return 1;
      return a.name.localeCompare(b.name);
    });
    items.forEach(p => grid.appendChild(card(p)));
  }
  function card(p) {
    const a = document.createElement('a');
    a.className = 'card' + (p.highlight ? ' highlight' : '');
    a.href = p.url || p.repo || '#';
    if (p.url) { a.target = '_blank'; a.rel = 'noopener'; }
    const catLabel = (data.categories.find(c => c.id === p.category) || {}).label || p.category;
    a.innerHTML = `
      <div class="top">
        <div class="name">${escape(p.name)}</div>
        <span class="category">${escape(catLabel)}</span>
      </div>
      <p class="tagline-sm">${escape(p.tagline)}</p>
      <div class="stack">
        ${(p.stack || []).map(s => `<span>${escape(s)}</span>`).join('')}
      </div>
      <div class="footer-row">
        <span class="status">${escape(p.status || '')}</span>
        <span class="links">
          ${p.url ? `<a href="${escape(p.url)}" target="_blank" rel="noopener">live →</a>` : ''}
          ${p.repo ? `<a href="${escape(p.repo)}" target="_blank" rel="noopener">code</a>` : ''}
        </span>
      </div>
    `;
    return a;
  }
  function escape(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
    }[c]));
  }

  filterBar.addEventListener('click', e => {
    const btn = e.target.closest('button.chip');
    if (!btn) return;
    filterBar.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render(btn.dataset.cat);
  });

  render('all');
})();
