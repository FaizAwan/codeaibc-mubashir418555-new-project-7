(function(){
  const u = MG.user();
  if (!u){ location.href = 'login.html'; return; }
  if (u.role === 'player'){ document.getElementById('rows').closest('.tablewrap').style.display = 'none';
    document.querySelector('.section-head').insertAdjacentHTML('beforeend','');
  }
  const mine = MG.games().filter(g => g.devId === u.id || (u.role === 'admin' && true));
  const totalPlays = mine.reduce((a, g) => a + (g.plays || 0), 0);
  const earnings = (totalPlays * 0.05).toFixed(2); /* demo rate: $0.05 per play */
  document.getElementById('kpis').innerHTML = `
    <div class="kpi"><div class="num">${mine.length}</div><div class="lbl">Games submitted</div></div>
    <div class="kpi"><div class="num">${mine.filter(g => g.status === 'Published').length}</div><div class="lbl">Published</div></div>
    <div class="kpi"><div class="num">${mine.filter(g => g.status === 'Awaiting Review').length}</div><div class="lbl">Awaiting review</div></div>
    <div class="kpi"><div class="num">${totalPlays}</div><div class="lbl">Total plays</div></div>
    <div class="kpi"><div class="num">$${earnings}</div><div class="lbl">Earnings (demo rate $0.05/play)</div></div>`;

  const badge = s => ({ 'Draft':'draft', 'Awaiting Review':'review', 'Published':'published', 'Rejected':'rejected' }[s] || 'draft');
  document.getElementById('rows').innerHTML = mine.map(g => `
    <tr><td><a href="game.html?id=${g.id}">${MG.esc(g.title)}</a></td>
    <td><span class="badge ${badge(g.status)}">${g.status}</span></td>
    <td>${g.plays || 0}</td><td>$${((g.plays || 0) * 0.05).toFixed(2)}</td>
    <td>${MG.esc(g.feedback || '—')}</td>
    <td>${g.status === 'Draft' || g.status === 'Rejected' ? `<a class="btn" href="submit.html?id=${g.id}">Edit</a>` : ''}</td></tr>`).join('')
    || '<tr><td colspan="6" class="empty">No games yet. Submit your first game!</td></tr>';
})();