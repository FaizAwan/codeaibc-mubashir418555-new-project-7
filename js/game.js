(function(){
  const id = new URLSearchParams(location.search).get('id');
  const g = MG.game(id);
  const head = document.getElementById('gameHead');
  if (!g || g.status !== 'Published'){
    head.innerHTML = '<h1>Game not available</h1><p class="empty">This game does not exist or is not published yet.</p>';
    return;
  }
  document.title = g.title + ' — Mobi Games';
  const votes = MG.votes(id);
  const avg = MG.avgRating(id);
  let started = false;

  head.innerHTML = `
    <div class="pagehead"><h1>${MG.esc(g.title)}</h1>
    <p style="color:var(--muted)">${MG.esc(g.category)} · by ${MG.esc(g.developer)} · ${(g.plays || 0)} plays · ${avg ? '★ ' + avg.toFixed(1) : 'Not yet rated'}</p></div>`;

  document.getElementById('playerWrap').innerHTML = `
    <div class="playframe" id="frame">
      <div class="empty" id="prePlay" style="position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center">
        <img src="${MG.thumb(g)}" alt="" width="280" style="border-radius:12px" loading="lazy">
        <button class="btn btn-primary" id="playBtn" style="font-size:1.05rem;padding:14px 34px">▶ Play now</button>
      </div>
      <button class="btn fs-btn" id="fsBtn" hidden aria-label="Toggle fullscreen">⛶ Fullscreen</button>
    </div>`;

  function start(){
    if (started) return; started = true;
    MG.addPlay(id);
    document.getElementById('prePlay').remove();
    document.getElementById('fsBtn').hidden = false;
    const f = document.createElement('iframe');
    f.title = g.title;
    f.allow = 'fullscreen; gamepad; keyboard-map';
    if (g.playable){ f.src = g.playable; }
    else if (g.fileData && g.fileType === 'text/html'){
      const blob = new Blob([atob(g.fileData.split(',')[1])], { type: 'text/html' });
      f.src = URL.createObjectURL(blob);
    } else {
      document.getElementById('frame').insertAdjacentHTML('beforeend',
        '<p class="empty" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">This submission stores a ZIP file which cannot run in the browser preview.</p>');
      return;
    }
    document.getElementById('frame').prepend(f);
  }
  document.getElementById('playBtn').addEventListener('click', start);
  document.getElementById('fsBtn').addEventListener('click', () => {
    const el = document.getElementById('frame');
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen && el.requestFullscreen();
  });

  const fav = MG.isFav(id), mv = MG.myVote(id);
  document.getElementById('gameInfo').innerHTML = `
    <div class="card" style="margin-top:18px">
      <h2 style="font-size:1.15rem;margin-bottom:8px">About this game</h2>
      <p style="color:var(--muted)">${MG.esc(g.desc)}</p>
      <p style="margin-top:10px"><strong>Controls:</strong> ${MG.esc(g.controls)}</p>
      <p style="margin-top:10px">${g.tags.map(t => `<span class="badge">#${MG.esc(t)}</span>`).join(' ')}</p>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:16px">
        <button class="btn" id="favBtn" aria-pressed="${fav}">${fav ? '♥ Favorited' : '♡ Add to favorites'}</button>
        <span class="vote">
          <button id="upBtn" class="${mv === 'up' ? 'active' : ''}" aria-label="Like">👍 ${votes.up}</button>
          <button id="downBtn" class="${mv === 'down' ? 'active' : ''}" aria-label="Dislike">👎 ${votes.down}</button>
        </span>
        <span class="stars" id="starRow" role="group" aria-label="Rate this game">
          ${[1,2,3,4,5].map(n => `<button data-star="${n}" class="${n <= MG.myRating(id) ? 'on' : ''}" aria-label="Rate ${n} stars">★</button>`).join('')}
        </span>
      </div>
    </div>`;

  document.getElementById('favBtn').addEventListener('click', e => {
    const r = MG.toggleFav(id);
    if (r.error) return toast(r.error);
    e.target.textContent = r.fav ? '♥ Favorited' : '♡ Add to favorites';
    e.target.setAttribute('aria-pressed', r.fav);
    toast(r.fav ? 'Added to favorites.' : 'Removed from favorites.');
  });
  document.getElementById('upBtn').addEventListener('click', () => { const r = MG.vote(id, 'up'); if (r.error) return toast(r.error); location.reload(); });
  document.getElementById('downBtn').addEventListener('click', () => { const r = MG.vote(id, 'down'); if (r.error) return toast(r.error); location.reload(); });
  document.getElementById('starRow').addEventListener('click', e => {
    const b = e.target.closest('[data-star]'); if (!b) return;
    const r = MG.rate(id, +b.dataset.star);
    if (r.error) return toast(r.error);
    toast('Thanks for rating!'); location.reload();
  });

  /* Comments */
  const cw = document.getElementById('commentsWrap');
  function renderComments(){
    const list = MG.comments(id);
    cw.innerHTML = `<div class="section-head"><h2>Comments (${list.length})</h2></div>
      <div class="card">
        ${MG.user() ? `<form id="cForm"><div class="field"><label for="cText">Add a comment</label>
          <textarea id="cText" maxlength="500" required placeholder="Share tips or feedback..."></textarea></div>
          <button class="btn btn-primary">Post comment</button></form>`
        : `<p class="empty"><a href="login.html">Log in</a> to join the conversation.</p>`}
        <div id="cList">${list.map(c =>
          `<div class="comment"><span class="who">${MG.esc(c.who)}</span><span class="when">${new Date(c.at).toLocaleDateString()}</span>
           <p>${MG.esc(c.text)}</p></div>`).join('') || '<p class="empty">No comments yet. Be the first!</p>'}</div>
      </div>`;
    const f = document.getElementById('cForm');
    if (f) f.addEventListener('submit', e => {
      e.preventDefault();
      const r = MG.addComment(id, document.getElementById('cText').value);
      if (r.error) return toast(r.error);
      renderComments();
    });
  }
  renderComments();

  /* Related: same category, then others */
  const rel = MG.publicGames().filter(x => x.id !== id).sort((a, b) =>
    (b.category === g.category) - (a.category === g.category)).slice(0, 6);
  document.getElementById('related').innerHTML = rel.map(x => MG.card(x)).join('');
})();