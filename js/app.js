/* Shared UI: header, footer, toast */
(function(){
  const u = MG.user();
  document.body.insertAdjacentHTML('afterbegin', `
    <header class="topbar"><div class="topbar-in">
      <button class="menu-toggle" id="menuBtn" aria-label="Open menu" aria-expanded="false">☰</button>
      <a class="logo" href="index.html">Mobi<b>Games</b></a>
      <form class="search" id="searchForm" role="search">
        <input type="search" id="searchInput" placeholder="Search games..." aria-label="Search games">
      </form>
      <nav class="cats" id="catNav" aria-label="Categories">
        <a href="index.html">All</a>
        ${MG.CATEGORIES.map(c => `<a href="index.html?cat=${encodeURIComponent(c)}">${c}</a>`).join('')}
        <a href="leaderboard.html">Leaderboard</a>
      </nav>
      <div id="authArea" style="display:flex;gap:8px;flex-shrink:0;align-items:center">
        ${u ? `<a class="btn btn-ghost" href="profile.html">${MG.esc(u.name)}</a>
               ${u.role === 'developer' || u.role === 'admin' ? '<a class="btn btn-ghost" href="dashboard.html">Dashboard</a>' : ''}
               ${u.role === 'admin' ? '<a class="btn btn-ghost" href="admin.html">Admin</a>' : ''}
               <button class="btn btn-ghost" id="logoutBtn">Log out</button>`
             : `<a class="btn btn-ghost" href="login.html">Log in</a><a class="btn btn-primary" href="register.html">Sign up</a>`}
      </div>
    </div></header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer><p>Mobi Games — play in your browser, publish your own games.</p>
    <p class="credit">Created by Muhammad Mubashir Ameen Sanjrani Baloch</p></footer>
    <div id="toast" role="status" aria-live="polite"></div>`);

  const btn = document.getElementById('menuBtn'), nav = document.getElementById('catNav');
  if (btn) btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  const sf = document.getElementById('searchForm');
  if (sf) sf.addEventListener('submit', e => {
    e.preventDefault();
    const q = document.getElementById('searchInput').value.trim();
    location.href = 'index.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  });
  const lo = document.getElementById('logoutBtn');
  if (lo) lo.addEventListener('click', () => MG.logout());

  window.toast = function(msg){
    const t = document.getElementById('toast');
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(t._h); t._h = setTimeout(() => t.style.display = 'none', 2600);
  };
  window.requireLogin = function(msg){
    if (MG.user()) return true;
    toast(msg || 'Please log in first.');
    setTimeout(() => location.href = 'login.html', 900);
    return false;
  };
})();