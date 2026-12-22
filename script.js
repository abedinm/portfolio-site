(async () => {
  const $ = (sel) => document.querySelector(sel);

  let data;
  try {
    const res = await fetch('./projects.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    // Opening index.html straight from disk (file://) blocks fetch, and a typo
    // in projects.json fails to parse. Say so instead of leaving "—" and an
    // empty grid.
    console.error('Could not load projects.json:', err);
    $('#person-name').textContent = 'Abedin M.';
    $('#person-tagline').textContent = '';
    $('#filter-bar').hidden = true;
    const notice = document.createElement('p');
    notice.className = 'load-error';
    notice.setAttribute('role', 'alert');
    notice.textContent = 'The project list could not be loaded. Please reload the page, or try again later.';
    $('#grid').appendChild(notice);
    return;
  }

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
  // A card holds its own "live" and "code" links, so it cannot itself be an
  // <a> (links may not nest; the browser would split the card apart). The
  // project name is the main link instead, and CSS stretches it over the
  // whole card so the card stays clickable.
  function card(p) {
    const el = document.createElement('article');
    el.className = 'card' + (p.highlight ? ' highlight' : '');
    const href = p.url || p.repo;
    const catLabel = (data.categories.find(c => c.id === p.category) || {}).label || p.category;
    const name = href
      ? `<a class="card-link" href="${escape(href)}" target="_blank" rel="noopener">${escape(p.name)}</a>`
      : escape(p.name);
    el.innerHTML = `
      <div class="top">
        <h2 class="name">${name}</h2>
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
    return el;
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
