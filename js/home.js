(function(){
  const params = new URLSearchParams(location.search);
  const q = (params.get('q') || '').toLowerCase();
  const cat = params.get('cat') || '';
  if (q) document.getElementById('searchInput').value = q;

  const games = MG.publicGames();
  const byPlays = [...games].sort((a, b) => (b.plays || 0) - (a.plays || 0));
  const byNew = [...games].sort((a, b) => b.createdAt - a.createdAt);

  document.getElementById('featuredRow').innerHTML =
    games.filter(g => g.featured).map(g => MG.card(g)).join('') || '<p class="empty">No featured games yet.</p>';
  document.getElementById('trendingGrid').innerHTML = byPlays.slice(0, 6).map(g => MG.card(g)).join('');
  document.getElementById('newGrid').innerHTML = byNew.slice(0, 6).map(g => MG.card(g)).join('');

  /* Category filter chips */
  const wrap = document.getElementById('catFilters');
  const cats = ['All', ...MG.CATEGORIES];
  let active = cat || 'All';
  function renderFilters(){
    wrap.innerHTML = cats.map(c =>
      `<button class="chip" aria-pressed="${c === active}" data-cat="${c}">${c}</button>`).join('');
  }
  function renderAll(){
    const list = games.filter(g =>
      (!q || g.title.toLowerCase().includes(q) || g.tags.join(' ').toLowerCase().includes(q)) &&
      (active === 'All' || g.category === active));
    document.getElementById('allGrid').innerHTML = list.map(g => MG.card(g)).join('');
    document.getElementById('noResults').hidden = list.length > 0;
  }
  wrap.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    active = b.dataset.cat; renderFilters(); renderAll();
  });
  renderFilters(); renderAll();
})();