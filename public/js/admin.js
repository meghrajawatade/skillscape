if (!requireAuth()) throw new Error('Not authenticated');
const user = getUser();
if (user?.role !== 'admin') { showToast('Admin access required', 'error'); window.location.href = '/dashboard'; throw new Error('Not admin'); }

document.getElementById('app').insertAdjacentHTML('afterbegin', renderSidebar('admin'));
initSidebar();

let analyticsData = null;
let allUsers = [];

async function loadAdmin() {
  try {
    [analyticsData, allUsers] = await Promise.all([
      api('/admin/analytics'),
      api('/admin/users')
    ]);
    renderStats();
    showTab('users');
  } catch (err) {}
}

function renderStats() {
  if (!analyticsData) return;
  document.getElementById('admin-stats').innerHTML = `
    <div class="glass-card stat-card">
      <div class="stat-icon purple">👥</div>
      <div>
        <div class="stat-value">${analyticsData.totalUsers}</div>
        <div class="stat-label">Total Users</div>
      </div>
    </div>
    <div class="glass-card stat-card">
      <div class="stat-icon green">✅</div>
      <div>
        <div class="stat-value">${analyticsData.activeUsers}</div>
        <div class="stat-label">Active</div>
      </div>
    </div>
    <div class="glass-card stat-card">
      <div class="stat-icon yellow">🎯</div>
      <div>
        <div class="stat-value">${analyticsData.totalSkills}</div>
        <div class="stat-label">Skills Tracked</div>
      </div>
    </div>
    <div class="glass-card stat-card">
      <div class="stat-icon red">🗺️</div>
      <div>
        <div class="stat-value">${analyticsData.totalCareers}</div>
        <div class="stat-label">Career Paths</div>
      </div>
    </div>
  `;
}

function showTab(tab, btn) {
  if (btn) {
    document.querySelectorAll('.top-bar ~ div .btn-sm, [onclick*="showTab"] ').forEach(b => {
      if (b.tagName === 'BUTTON') b.className = 'btn btn-secondary btn-sm';
    });
    btn.className = 'btn btn-primary btn-sm';
  }
  const container = document.getElementById('tab-content');

  if (tab === 'users') {
    container.innerHTML = `
      <div class="table-container">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Points</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${allUsers.map(u => `
              <tr>
                <td style="font-weight: 600;">${u.name}</td>
                <td>${u.email}</td>
                <td><span class="tag tag-primary">${u.currentRole}</span></td>
                <td style="font-weight: 700;">${u.points}</td>
                <td><span class="tag ${u.isActive ? 'tag-green' : 'tag-red'}">${u.isActive ? 'Active' : 'Inactive'}</span></td>
                <td><button class="btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}" onclick="toggleUser('${u._id}')">${u.isActive ? 'Deactivate' : 'Activate'}</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (tab === 'analytics' && analyticsData) {
    container.innerHTML = `
      <div class="grid-2">
        <div class="glass-card">
          <h4 style="margin-bottom: 16px;">🔥 Popular Skills</h4>
          <canvas id="skills-chart" height="250"></canvas>
        </div>
        <div class="glass-card">
          <h4 style="margin-bottom: 16px;">👥 Role Distribution</h4>
          <canvas id="roles-chart" height="250"></canvas>
        </div>
      </div>
    `;
    // Render charts
    setTimeout(() => {
      new Chart(document.getElementById('skills-chart').getContext('2d'), {
        type: 'bar',
        data: {
          labels: analyticsData.popularSkills.map(s => s._id),
          datasets: [{
            label: 'Users',
            data: analyticsData.popularSkills.map(s => s.count),
            backgroundColor: 'rgba(167, 139, 250, 0.35)',
            borderColor: '#a78bfa', borderWidth: 1, borderRadius: 6
          }]
        },
        options: {
          indexAxis: 'y', responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: 'rgba(63, 63, 70, 0.3)' }, ticks: { color: '#71717a' } },
            y: { grid: { display: false }, ticks: { color: '#fafafa', font: { size: 11 } } }
          }
        }
      });
      new Chart(document.getElementById('roles-chart').getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: analyticsData.roleDistribution.map(r => r._id),
          datasets: [{
            data: analyticsData.roleDistribution.map(r => r.count),
            backgroundColor: ['#a78bfa', '#34d399', '#fbbf24'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { labels: { color: '#a1a1aa' } } }
        }
      });
    }, 100);
  } else if (tab === 'careers') {
    container.innerHTML = `
      <div class="glass-card" style="margin-bottom: 16px;">
        <h4>Total Career Paths: ${analyticsData?.totalCareers || 0}</h4>
        <p style="font-size: 0.85rem;">Career paths are seeded during database initialization. Use the API to add new career paths.</p>
      </div>
    `;
  }
}

async function toggleUser(userId) {
  try {
    const res = await api(`/admin/users/${userId}/toggle`, { method: 'PUT' });
    showToast(`User ${res.isActive ? 'activated' : 'deactivated'}`, 'success');
    allUsers = await api('/admin/users');
    showTab('users');
  } catch (err) {}
}

loadAdmin();
