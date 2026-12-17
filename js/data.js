/* Mobi Games - shared data layer (localStorage demo backend) */
const MG = {
  KEY: {
    users:'mg_users', session:'mg_session', games:'mg_games', ratings:'mg_ratings',
    comments:'mg_comments', plays:'mg_plays', favs:'mg_favs', scores:'mg_scores', recent:'mg_recent'
  },
  get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){ alert('Storage full: reduce uploaded file size.'); } },
  uid(){ return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); },
  esc(s){ const d = document.createElement('div'); d.textContent = String(s ?? ''); return d.innerHTML; },

  CATEGORIES: ['Arcade','Racing','Shooting','Board','Puzzle','Sports','Multiplayer'],

  /* Simple hash so plain passwords are not stored verbatim (demo only, not real security) */
  hash(p){ let h = 5381; for (let i = 0; i < p.length; i++) h = ((h << 5) + h + p.charCodeAt(i)) | 0; return 'h' + (h >>> 0).toString(36); },

  user(){
    const id = MG.get(MG.KEY.session, null);
    if (!id) return null;
    return MG.get(MG.KEY.users, []).find(u => u.id === id) || null;
  },
  login(email, pass){
    const u = MG.get(MG.KEY.users, []).find(u => u.email.toLowerCase() === email.toLowerCase() && u.pass === MG.hash(pass));
    if (u){ MG.set(MG.KEY.session, u.id); return u; }
    return null;
  },
  logout(){ localStorage.removeItem(MG.KEY.session); location.href = 'index.html'; },
  register(name, email, pass, role){
    const users = MG.get(MG.KEY.users, []);
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return { error: 'This email is already registered.' };
    const u = { id: MG.uid(), name, email, pass: MG.hash(pass), role, created: Date.now() };
    users.push(u); MG.set(MG.KEY.users, users); MG.set(MG.KEY.session, u.id);
    return { user: u };
  },

  games(){ return MG.get(MG.KEY.games, []); },
  saveGames(g){ MG.set(MG.KEY.games, g); },
  game(id){ return MG.games().find(g => g.id === id); },
  publicGames(){ return MG.games().filter(g => g.status === 'Published'); },

  addPlay(id){
    const plays = MG.get(MG.KEY.plays, {});
    plays[id] = (plays[id] || 0) + 1; MG.set(MG.KEY.plays, plays);
    const g = MG.game(id); if (g){ g.plays = (g.plays || 0) + 1; MG.saveGames(MG.games()); }
    const rec = MG.get(MG.KEY.recent, {}).id ? MG.get(MG.KEY.recent, {}) : {};
    const list = (rec.list || []).filter(x => x !== id); list.unshift(id);
    MG.set(MG.KEY.recent, { list: list.slice(0, 12) });
  },
  playCount(id){ return (MG.get(MG.KEY.plays, {})[id] || 0); },

  rate(id, stars){
    const u = MG.user(); if (!u) return { error: 'Login to rate games.' };
    if (!(stars >= 1 && stars <= 5)) return { error: 'Invalid rating.' };
    const r = MG.get(MG.KEY.ratings, {}); r[id] = r[id] || {}; r[id][u.id] = stars;
    MG.set(MG.KEY.ratings, r); return { ok: true };
  },
  avgRating(id){
    const r = MG.get(MG.KEY.ratings, {})[id] || {};
    const v = Object.values(r);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  },
  myRating(id){
    const u = MG.user(); if (!u) return 0;
    return (MG.get(MG.KEY.ratings, {})[id] || {})[u.id] || 0;
  },

  vote(id, dir){
    const u = MG.user(); if (!u) return { error: 'Login to vote.' };
    const v = MG.get(MG.KEY.votes, {}); v[id] = v[id] || {}; v[id][u.id] = dir; MG.set(MG.KEY.votes, v);
    return { ok: true };
  },
  votes(id){
    const v = MG.get(MG.KEY.votes, {})[id] || {};
    let up = 0, down = 0; Object.values(v).forEach(x => x === 'up' ? up++ : down++);
    return { up, down };
  },
  myVote(id){
    const u = MG.user(); if (!u) return null;
    return (MG.get(MG.KEY.votes, {})[id] || {})[u.id] || null;
  },

  comments(id){ return (MG.get(MG.KEY.comments, {})[id] || []); },
  addComment(id, text){
    const u = MG.user(); if (!u) return { error: 'Login to comment.' };
    text = String(text || '').trim(); if (!text) return { error: 'Write something first.' };
    if (text.length > 500) return { error: 'Comment too long (max 500 chars).' };
    const c = MG.get(MG.KEY.comments, {});
    c[id] = c[id] || []; c[id].unshift({ who: u.name, text, at: Date.now() });
    MG.set(MG.KEY.comments, c); return { ok: true };
  },

  toggleFav(id){
    const u = MG.user(); if (!u) return { error: 'Login to add favorites.' };
    const f = MG.get(MG.KEY.favs, {}); f[u.id] = f[u.id] || [];
    const i = f[u.id].indexOf(id);
    if (i >= 0) f[u.id].splice(i, 1); else f[u.id].push(id);
    MG.set(MG.KEY.favs, f); return { ok: true, fav: i < 0 };
  },
  isFav(id){
    const u = MG.user(); return !!(u && (MG.get(MG.KEY.favs, {})[u.id] || []).includes(id));
  },

  saveScore(gameId, score, name){
    const s = MG.get(MG.KEY.scores, []);
    s.push({ game: gameId, score: Math.max(0, Math.floor(score)), name: name || 'Guest', at: Date.now() });
    s.sort((a, b) => b.score - a.score);
    MG.set(MG.KEY.scores, s.slice(0, 500));
  },
  topScores(gameId, n = 10){
    return MG.get(MG.KEY.scores, []).filter(s => !gameId || s.game === gameId).slice(0, n);
  },

  /* Thumbnail placeholder art: generated SVG so no external images are needed */
  thumb(g){
    const hue = g.hue || 210;
    const t = MG.esc(g.title);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${t} cover art">
      <defs><linearGradient id="gr${g.id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="hsl(${hue},60%,26%)"/><stop offset="1" stop-color="hsl(${(hue+40)%360},70%,14%)"/>
      </linearGradient></defs>
      <rect width="320" height="200" fill="url(#gr${g.id})"/>
      <circle cx="260" cy="40" r="70" fill="hsl(${hue},70%,40%)" opacity=".25"/>
      <circle cx="40" cy="170" r="90" fill="hsl(${(hue+80)%360},70%,45%)" opacity=".18"/>
      <text x="160" y="108" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="26" fill="hsl(${hue},80%,78%)">${t}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  },

  card(g){
    const a = MG.avgRating(g.id);
    return `<a class="gcard" href="game.html?id=${g.id}">
      <div class="thumb"><img src="${MG.thumb(g)}" alt="${MG.esc(g.title)} cover" width="320" height="200" loading="lazy"></div>
      <div class="body"><h3>${MG.esc(g.title)}</h3>
      <div class="meta"><span class="badge">${MG.esc(g.category)}</span><span>${a ? '★ ' + a.toFixed(1) : '☆ New'} · ${(g.plays || 0)} plays</span></div></div></a>`;
  },

  seed(){
    if (MG.get(MG.KEY.games, []).length) return;
    const now = Date.now();
    const games = [
      { id:'sheru-runner', title:'Sheru Bhai 3D Runner', category:'Arcade',
        desc:'Sheru Bhai, the white lion boss in a white suit, sprints along the railway tracks of Karachi. Dodge oncoming trains and hurdles, grab stacks of dollars, and after 30 seconds of survival hop on his bike for double speed. Every 2500 score a portal opens and shifts the whole world into a new dimension.',
        controls:'Arrow Left / A and Arrow Right / D (or swipe) to change lane · Space / Arrow Up to jump · Swipe up on mobile to jump',
        tags:['endless runner','3d','lion','karachi'], developer:'Mobi Studios', status:'Published',
        plays:0, likes:0, dislikes:0, createdAt:now-86400000*9, hue:32, playable:'games/sheru.html', featured:true },
      { id:'carrom-mobi', title:'Carrom Multiplayer', category:'Board',
        desc:'Classic carrom on one device for 2, 3 or 4 players, or 1 vs Computer. Flick the striker, pocket your coins, and cover the red Queen for a 50 point bonus. Pocketing the striker is a foul with a coin penalty, and every pocketed coin earns an extra turn.',
        controls:'Drag the striker to position it on the baseline · Drag back and release to aim and set power · Works with mouse or touch',
        tags:['carrom','board','local multiplayer','physics'], developer:'Mobi Studios', status:'Published',
        plays:0, likes:0, dislikes:0, createdAt:now-86400000*6, hue:150, playable:'games/carrom.html', featured:true },
      { id:'sniper-mobi', title:'Sniper Mission Mobi', category:'Shooting',
        desc:'A first-person sniper mission shooter for laptop and desktop. Three missions in the desert, the jungle and the city. Hold the right mouse button to look through the scope, left click to fire. Bullets are limited: one per target plus three spares. Miss and you may not finish the mission.',
        controls:'Mouse to aim · Hold Right Mouse Button for scope zoom · Left Click to fire · R to restart mission',
        tags:['sniper','fps','missions','desktop'], developer:'Mobi Studios', status:'Published',
        plays:0, likes:0, dislikes:0, createdAt:now-86400000*3, hue:280, playable:'games/sniper.html', featured:false }
    ];
    MG.saveGames(games);
    const users = MG.get(MG.KEY.users, []);
    if (!users.some(u => u.role === 'admin')){
      users.push({ id:'admin-seed', name:'Platform Admin', email:'admin@mobi.games', pass:MG.hash('admin123'), role:'admin', created:now });
      MG.set(MG.KEY.users, users);
    }
  }
};
MG.seed();