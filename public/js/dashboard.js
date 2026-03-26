if (!requireAuth()) throw new Error('Not authenticated');

// Inject sidebar
document.getElementById('app').insertAdjacentHTML('afterbegin', renderSidebar('dashboard'));
initSidebar();

const user = getUser();
document.getElementById('user-greeting').textContent = `Hello, ${user?.name || 'User'}! 👋`;

(async function loadDashboard() {
  try {
    const data = await api('/dashboard');

    // Stats
    document.getElementById('total-skills').textContent = data.skillSummary.totalSkills;
    document.getElementById('avg-proficiency').textContent = data.skillSummary.avgProficiency;
    document.getElementById('total-points').textContent = data.points;

    // AI Recommendation
    const recEl = document.getElementById('recommendation');
    if (data.recommendation) {
      recEl.innerHTML = `
        <div style="padding: 16px; background: var(--primary-dim); border-radius: var(--radius-sm); margin-bottom: 12px;">
          <div style="font-weight: 700; font-size: 1.1rem; color: var(--primary); margin-bottom: 8px;">
            Learn: ${data.recommendation.skill}
          </div>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin: 0;">${data.recommendation.reason}</p>
        </div>
        <a href="/skills" class="btn btn-primary btn-sm">Add This Skill →</a>
      `;
    }

    // Top Skill
    const topEl = document.getElementById('top-skill');
    if (data.skillSummary.topSkill) {
      const prof = data.skillSummary.topSkill.proficiency;
      const stars = '★'.repeat(prof) + '☆'.repeat(5 - prof);
      topEl.innerHTML = `
        <div style="text-align: center; padding: 16px;">
          <div style="font-size: 2rem; margin-bottom: 8px;">💎</div>
          <div style="font-weight: 700; font-size: 1.2rem; margin-bottom: 8px;">${data.skillSummary.topSkill.name}</div>
          <div style="color: var(--accent-yellow); font-size: 1.3rem; letter-spacing: 2px;">${stars}</div>
        </div>
      `;
    }

    // Career Matches
    const matchesEl = document.getElementById('career-matches');
    if (data.careerMatches.length > 0) {
      matchesEl.innerHTML = data.careerMatches.map(m => `
        <div style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span style="font-weight: 600; font-size: 0.9rem;">${m.title}</span>
            <span class="tag ${m.percentage >= 70 ? 'tag-green' : m.percentage >= 40 ? 'tag-yellow' : 'tag-red'}">${m.percentage}% match</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${m.percentage}%"></div>
          </div>
          <div style="font-size: 0.75rem; color: var(--muted); margin-top: 4px;">${m.matched}/${m.total} skills matched</div>
        </div>
      `).join('');
    } else {
      matchesEl.innerHTML = '<div class="empty-state" style="padding: 20px;"><p>Add skills to see career matches</p></div>';
    }

    // Weekly Chart
    if (data.weeklyProgress) {
      const ctx = document.getElementById('weekly-chart').getContext('2d');
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.weeklyProgress.map(w => w.label),
          datasets: [{
            label: 'Skills Activity',
            data: data.weeklyProgress.map(w => w.skills),
            backgroundColor: 'rgba(167, 139, 250, 0.35)',
            borderColor: '#a78bfa',
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(63, 63, 70, 0.3)' }, ticks: { color: '#71717a' } },
            x: { grid: { display: false }, ticks: { color: '#71717a' } }
          }
        }
      });
    }

    // Recent Badges
    const badgesEl = document.getElementById('recent-badges');
    if (data.recentBadges.length > 0) {
      badgesEl.innerHTML = `<div style="display: flex; flex-wrap: wrap; gap: 12px;">
        ${data.recentBadges.map(b => `
          <div style="display: flex; align-items: center; gap: 8px; padding: 8px 14px; background: var(--accent-yellow-dim); border-radius: 20px;">
            <span>${b.icon}</span>
            <span style="font-size: 0.8rem; font-weight: 600;">${b.name}</span>
          </div>
        `).join('')}
      </div>`;
    } else {
      badgesEl.innerHTML = '<div class="empty-state" style="padding: 20px;"><p style="font-size: 0.85rem;">No badges yet. Start adding skills!</p></div>';
    }

  } catch (err) {
    console.error('Dashboard error:', err);
  }
})();
