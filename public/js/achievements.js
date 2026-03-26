if (!requireAuth()) throw new Error('Not authenticated');
document.getElementById('app').insertAdjacentHTML('afterbegin', renderSidebar('achievements'));
initSidebar();

(async function loadBadges() {
  try {
    const data = await api('/badges');
    document.getElementById('total-pts').textContent = data.points;

    const container = document.getElementById('badges-container');
    container.innerHTML = data.badges.map(b => `
      <div class="glass-card badge-item ${b.earned ? '' : 'locked'}">
        <div class="badge-icon">${b.icon}</div>
        <div class="badge-name">${b.name}</div>
        <div class="badge-desc">${b.description}</div>
        <div style="margin-top: 8px;">
          ${b.earned
            ? '<span class="tag tag-green">✓ Unlocked</span>'
            : `<span class="tag tag-yellow" style="font-size: 0.7rem;">🔒 ${b.condition}</span>`
          }
        </div>
        ${b.pointsRequired > 0 ? `<div style="font-size: 0.7rem; color: var(--muted); margin-top: 4px;">+${b.pointsRequired} pts</div>` : ''}
      </div>
    `).join('');
  } catch(err) {}
})();
