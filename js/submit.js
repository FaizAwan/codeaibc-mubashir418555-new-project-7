/* The category <select> options are injected above via MG_CATS placeholder replaced here */
(function(){
  const sel = document.getElementById('cat');
  if (sel && !sel.options.length) sel.innerHTML = MG.CATEGORIES.map(c => `<option>${c}</option>`).join('');

  const u = MG.user();
  if (!u){ location.href = 'login.html'; return; }
  if (u.role === 'player'){ toast('Switch to a developer account to submit games.'); }

  const editId = new URLSearchParams(location.search).get('id');
  const g = editId ? MG.game(editId) : null;
  if (g && (g.devId !== u.id && u.role !== 'admin')){ location.href = 'dashboard.html'; return; }
  if (g){
    document.getElementById('title').value = g.title;
    document.getElementById('desc').value = g.desc;
    sel.value = g.category;
    document.getElementById('tags').value = g.tags.join(', ');
    document.getElementById('controls').value = g.controls;
    document.getElementById('video').value = g.video || '';
    document.querySelector('.pagehead h1').textContent = 'Edit game: ' + g.title;
  }

  function readImg(input){
    return new Promise(res => {
      const f = input.files && input.files[0];
      if (!f) return res(null);
      if (f.size > 300 * 1024){ toast(f.name + ' is over 300 KB — stored without it.'); return res(null); }
      const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f);
    });
  }
  function readFile(input){
    return new Promise(res => {
      const f = input.files && input.files[0];
      if (!f) return res(null);
      if (f.size > 900 * 1024){ toast('Game file too large for browser storage (max ~900 KB).'); return res(null); }
      const r = new FileReader(); r.onload = () => res({ data: r.result, type: f.type || 'application/octet-stream', name: f.name }); r.readAsDataURL(f);
    });
  }

  async function save(status){
    const err = document.getElementById('err'), ok = document.getElementById('okMsg');
    err.textContent = ''; ok.hidden = true;
    const title = document.getElementById('title').value.trim();
    const desc = document.getElementById('desc').value.trim();
    const controls = document.getElementById('controls').value.trim();
    if (title.length < 3) { err.textContent = 'Title needs at least 3 characters.'; return; }
    if (desc.length < 20) { err.textContent = 'Description needs at least 20 characters.'; return; }
    if (!controls) { err.textContent = 'Describe the controls.'; return; }

    const [i1, i2, i3, file] = await Promise.all([
      readImg(document.getElementById('img1920')), readImg(document.getElementById('img800')),
      readImg(document.getElementById('imgTall')), readFile(document.getElementById('gfile'))
    ]);

    const games = MG.games();
    let target = g;
    if (!target){
      target = { id: MG.uid(), devId: u.id, developer: u.name, plays: 0, createdAt: Date.now(), hue: Math.floor(Math.random() * 360) };
      games.push(target);
    }
    Object.assign(target, {
      title, desc, controls, status,
      category: sel.value,
      tags: document.getElementById('tags').value.split(',').map(t => t.trim()).filter(Boolean),
      video: document.getElementById('video').value.trim() || null,
      images: { wide: i1, square: i2, tall: i3 },
      feedback: status === 'Awaiting Review' ? null : target.feedback,
      fileData: file ? file.data : target.fileData || null,
      fileType: file ? file.type : target.fileType || null,
      fileName: file ? file.name : target.fileName || null
    });
    MG.saveGames(games);
    ok.textContent = status === 'Draft' ? 'Draft saved.' : 'Submitted! Status: Awaiting Review.';
    ok.hidden = false;
    setTimeout(() => location.href = 'dashboard.html', 1100);
  }
  document.getElementById('saveDraft').addEventListener('click', () => save('Draft'));
  document.getElementById('sendReview').addEventListener('click', () => save('Awaiting Review'));
})();
</script>

<file path="admin.html">
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Admin review — Mobi Games</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Sora:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<main>
  <div class="pagehead"><h1>Admin — game review queue</h1></div>
  <div id="queue"></div>
  <div class="section-head"><h2>All games</h2></div>
  <div class="tablewrap"><table>
    <thead><tr><th>Game</th><th>Developer</th><th>Status</th><th>Plays</th><th>Action</th></tr></thead>
    <tbody id="allRows"></tbody>
  </table></div>
</main>
<script src="js/data.js"></script>
<script src="js/app.js"></script>
<script src="js/admin.js"></script>
</body>
</html>