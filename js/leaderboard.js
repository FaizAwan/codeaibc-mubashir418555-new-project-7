(function(){
  const sel = document.getElementById('gameFilter');
  sel.innerHTML += MG.publicGames().map(g => `<option value="${g.id}">${MG.esc(g.title)}</option>`).join('');
  function render(){
    const rows = MG.topScores(sel.value || null, 25);
    document.getElementById('rows').innerHTML = rows.map((s, i) => `
      <tr><td>${i + 1}</td><td>${MG.esc(s.name)}</td>
      <td>${MG.esc((MG.game(s.game) || {}).title || s.game)}</td>
      <td><strong>${s.score}</strong></td><td>${new Date(s.at).toLocaleDateString()}</td></tr>`).join('')
      || '<tr><td colspan="5" class="empty">No scores yet — play a game and set the first record!</td></tr>';
  }
  sel.addEventListener('change', render);
  render();
})();