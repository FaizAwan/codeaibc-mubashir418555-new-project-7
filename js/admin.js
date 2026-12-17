(function(){
  const u = MG.user();
  if (!u || u.role !== 'admin'){
    document.getElementById('queue').innerHTML = '<p class="empty">Admin access only. <a href="login.html" style="color:var(--accent)">Log in</a> as admin@mobi.games / admin123.</p>';
    document.querySelector('.tablewrap').style.display = 'none';
    return;
  }
  const queue = MG.games().filter(g => g.status === 'Awaiting Review');
  document.getElementById('queue').innerHTML = queue.map(g => `
    <div class="card" style="margin-bottom:14px">
      <h3>${MG.esc(g.title)} <span class="badge review">Awaiting Review</span></h3>
      <p style="color:var(--muted);margin:8px 0">${MG.esc(g.desc)}</p>
      <p><strong>Category:</strong> ${MG.esc(g.category)} · <strong>Developer:</strong> ${MG.esc(g.developer)} · <strong>Controls:</strong> ${MG.esc(g.controls)}</p>
      ${g.video ? `<p><a href="${MG.esc(g.video)}" target="_blank" rel="noopener" style="color:var(--accent)">Preview video</a></p>` : ''}
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
        <button class="btn btn-primary" data-approve="${g.id}">Approve & publish</button>
        <button class="btn btn-danger" data-reject="${g.id}">Reject</button>
      </div>
    </div>`).join('') || '<p class="empty">The review queue is empty. 🎉</p>';

  document.getElementById('queue').addEventListener('click', e => {
    const ap = e.target.closest('[data-approve]'), rj = e.target.closest('[data-reject]');
    if (ap){
      const games = MG.games(); const g = games.find(x => x.id === ap.dataset.approve);
      g.status = 'Published'; g.feedback = null; MG.saveGames(games); toast('Game published.'); location.reload();
    }
    if (rj){
      const fb = prompt('Rejection feedback for the developer:');
      if (fb === null) return;
      const games = MG.games(); const g = games.find(x => x.id === rj.dataset.reject);
      g.status = 'Rejected'; g.feedback = fb || 'No feedback given.'; MG.saveGames(games);
      toast('Game rejected.'); location.reload();
    }
  });

  document.getElementById('allRows').innerHTML = MG.games().map(g => `
    <tr><td>${MG.esc(g.title)}</td><td>${MG.esc(g.developer)}</td><td>${g.status}</td>
    <td>${g.plays || 0}</td>
    <td>${g.status === 'Published' ? `<button class="btn btn-danger" data-unpub="${g.id}">Unpublish</button>` : ''}</td></tr>`).join('');
  document.getElementById('allRows').addEventListener('click', e => {
    const b = e.target.closest('[data-unpub]'); if (!b) return;
    const games = MG.games(); games.find(x => x.id === b.dataset.unpub).status = 'Draft';
    MG.saveGames(games); toast('Moved back to draft.'); location.reload();
  });
})();
</script>

<file path="profile.html">
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My profile — Mobi Games</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Sora:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<main>
  <div class="pagehead" id="phead"></div>
  <div class="section-head"><h2>Recently played</h2></div>
  <div class="grid" id="recent"></div>
  <div class="section-head"><h2>My favorites</h2></div>
  <div class="grid" id="favs"></div>
</main>
<script src="js/data.js"></script>
<script src="js/app.js"></script>
<script src="js/profile.js"></script>
</body>
</html>