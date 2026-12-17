/* Admin review queue: approve/reject submitted games with feedback */
(function(){
  const u = MG.user();
  const queueEl = document.getElementById('queue');
  const tableWrap = document.querySelector('.tablewrap');
  if (!u || u.role !== 'admin'){
    queueEl.innerHTML = '<p class="empty">Admin access only. <a href="login.html" style="color:var(--accent)">Log in</a> as admin@mobi.games / admin123.</p>';
    if (tableWrap) tableWrap.style.display = 'none';
    return;
  }

  const queue = MG.games().filter(g => g.status === 'Awaiting Review');
  queueEl.innerHTML = queue.map(g => `
    <div class="card" style="margin-bottom:14px">
      <h3>${MG.esc(g.title)} <span class="badge review">Awaiting Review</span></h3>
      <p style="color:var(--muted);margin:8px 0">${MG.esc(g.desc)}</p>
      <p><strong>Category:</strong> ${MG.esc(g.category)} · <strong>Developer:</strong> ${MG.esc(g.developer)} · <strong>Controls:</strong> ${MG.esc(g.controls)}</p>
      ${g.video ? `<p><a href="${MG.esc(g.video)}" target="_blank" rel="noopener" style="color:var(--accent)">Preview video</a></p>` : ''}
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
        <button class="btn btn-primary" data-approve="${g.id}">Approve &amp; publish</button>
        <button class="btn btn-danger" data-reject="${g.id}">Reject</button>
      </div>
    </div>`).join('') || '<p class="empty">The review queue is empty. 🎉</p>';

  queueEl.addEventListener('click', e => {
    const ap = e.target.closest('[data-approve]');
    const rj = e.target.closest('[data-reject]');
    if (ap){
      const games = MG.games();
      const g = games.find(x => x.id === ap.dataset.approve);
      if (g){ g.status = 'Published'; g.feedback = null; MG.saveGames(games); }
      toast('Game published.'); location.reload();
    }
    if (rj){
      const fb = prompt('Rejection feedback for the developer:');
      if (fb === null) return;
      const games = MG.games();
      const g = games.find(x => x.id === rj.dataset.reject);
      if (g){ g.status = 'Rejected'; g.feedback = fb || 'No feedback given.'; MG.saveGames(games); }
      toast('Game rejected.'); location.reload();
    }
  });

  const allRows = document.getElementById('allRows');
  allRows.innerHTML = MG.games().map(g => `
    <tr><td>${MG.esc(g.title)}</td><td>${MG.esc(g.developer)}</td><td>${MG.esc(g.status)}</td>
    <td>${g.plays || 0}</td>
    <td>${g.status === 'Published' ? `<button class="btn btn-danger" data-unpub="${g.id}">Unpublish</button>` : ''}</td></tr>`).join('');
  allRows.addEventListener('click', e => {
    const b = e.target.closest('[data-unpub]');
    if (!b) return;
    const games = MG.games();
    const g = games.find(x => x.id === b.dataset.unpub);
    if (g){ g.status = 'Draft'; MG.saveGames(games); }
    toast('Moved back to draft.'); location.reload();
  });
})();