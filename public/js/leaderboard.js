if (!requireAuth()) throw new Error('Not authenticated');
document.getElementById('app').insertAdjacentHTML('afterbegin', renderSidebar('leaderboard'));
initSidebar();

const currentUserId = getUser()?.id;

async function filterLeaderboard(filter, btn) {
  if (btn) {
    document.querySelectorAll('.top-bar .btn-sm').forEach(b => {
      b.className = 'btn btn-sm btn-secondary';
    });
    btn.className = 'btn btn-sm btn-primary active-filter';
  }
  await loadLeaderboard(filter);
}

async function loadLeaderboard(filter = 'all') {
  try {
    const data = await api(`/leaderboard?filter=${filter}`);
    const container = document.getElementById('leaderboard-container');

    if (data.currentUser) {
      container.innerHTML = `
        <div class="glass-card" style="margin-bottom: 24px; display: flex; align-items: center; gap: 16px;">
          <div style="font-size: 2rem;">📍</div>
          <div>
            <div style="font-size: 0.8rem; color: var(--muted);">Your Rank</div>
            <div style="font-weight: 700; font-size: 1.5rem; color: var(--primary);">#${data.currentUser.rank}</div>
          </div>
          <div style="flex: 1;"></div>
          <div>
            <div style="font-size: 0.8rem; color: var(--muted);">Points</div>
            <div style="font-weight: 700; font-size: 1.5rem; color: var(--accent-yellow);">${data.currentUser.points}</div>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = '';
    }

    container.innerHTML += `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Name</th>
              <th>Role</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            ${data.leaderboard.map(u => `
              <tr class="${u.id === currentUserId ? 'highlight' : ''}">
                <td>
                  ${u.rank <= 3 ? `<span class="rank-badge rank-${u.rank}">${u.rank}</span>` : u.rank}
                </td>
                <td style="font-weight: 600;">${u.name} ${u.id === currentUserId ? '(You)' : ''}</td>
                <td><span class="tag tag-primary">${u.currentRole}</span></td>
                <td style="font-weight: 700; color: var(--accent-yellow);">${u.points}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {}
}

loadLeaderboard();
