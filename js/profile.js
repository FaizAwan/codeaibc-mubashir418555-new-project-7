(function(){
  const u = MG.user();
  if (!u){ location.href = 'login.html'; return; }
  document.getElementById('phead').innerHTML =
    `<h1>${MG.esc(u.name)}</h1><p style="color:var(--muted)">${MG.esc(u.email)} · ${u.role} account</p>`;
  const recentIds = MG.get(MG.KEY.recent, {}).list || [];
  const favIds = MG.get(MG.KEY.favs, {})[u.id] || [];
  const pick = ids => ids.map(id => MG.game(id)).filter(g => g && g.status === 'Published');
  document.getElementById('recent').innerHTML = pick(recentIds).map(g => MG.card(g)).join('') || '<p class="empty">Play a game to fill this list.</p>';
  document.getElementById('favs').innerHTML = pick(favIds).map(g => MG.card(g)).join('') || '<p class="empty">No favorites yet. Tap ♡ on a game page.</p>';
})();