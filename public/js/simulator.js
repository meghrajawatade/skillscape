if (!requireAuth()) throw new Error('Not authenticated');
document.getElementById('app').insertAdjacentHTML('afterbegin', renderSidebar('simulator'));
initSidebar();

async function loadCareers() {
  try {
    const careers = await api('/careers');
    const select = document.getElementById('target-role');
    careers.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.title;
      opt.textContent = c.title;
      select.appendChild(opt);
    });
  } catch (err) {}
}

async function generateTimeline() {
  const targetRole = document.getElementById('target-role').value;
  const duration = document.getElementById('duration').value;
  if (!targetRole) { showToast('Select a target role', 'warning'); return; }

  try {
    await api('/timeline/generate', {
      method: 'POST',
      body: JSON.stringify({ targetRole, duration })
    });
    showToast('Timeline generated! 🗺️', 'success');
    loadTimelines();
  } catch (err) {}
}

async function loadTimelines() {
  try {
    const timelines = await api('/timeline');
    const container = document.getElementById('timelines-container');

    if (timelines.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🗺️</div>
          <h3>No timelines yet</h3>
          <p>Select a target role and timeframe above to generate your personalized learning plan.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = timelines.map(tl => `
      <div class="glass-card" style="margin-bottom: 32px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <div>
            <h3 style="margin-bottom: 4px;">🎯 ${tl.targetRole}</h3>
            <span class="tag tag-primary">${tl.duration}</span>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 0.8rem; color: var(--muted); margin-bottom: 4px;">Progress</div>
            <div style="font-weight: 700; font-size: 1.5rem; color: ${tl.progress >= 100 ? 'var(--accent-green)' : 'var(--primary)'};">${tl.progress}%</div>
          </div>
        </div>
        <div class="progress-bar" style="margin-bottom: 20px; height: 10px;">
          <div class="progress-fill" style="width: ${tl.progress}%"></div>
        </div>
        <div class="timeline-wrapper">
          <div class="timeline-track">
            ${tl.milestones.map((m, idx) => `
              <div class="timeline-card glass-card ${m.completed ? 'milestone-completed' : ''}" style="padding: 20px;">
                <div class="timeline-week">Week ${m.week}</div>
                <h4 style="margin-bottom: 8px; font-size: 1rem;">${m.skill}</h4>
                <p style="font-size: 0.8rem; margin-bottom: 12px;">${m.description || ''}</p>
                <div style="font-size: 0.75rem; color: var(--muted); margin-bottom: 8px;">⏱ ${m.timeNeeded}</div>
                ${m.resources ? `<div style="margin-bottom: 12px;">
                  ${m.resources.map(r => `<a href="${r.url}" target="_blank" style="display: block; font-size: 0.75rem; margin-bottom: 4px;">📚 ${r.title}</a>`).join('')}
                </div>` : ''}
                ${!m.completed ? `
                <button class="btn btn-success btn-sm" onclick="completeMilestone('${tl._id}', ${idx})">✓ Complete</button>
                ` : '<span class="tag tag-green">✓ Completed</span>'}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {}
}

async function completeMilestone(timelineId, milestoneIndex) {
  try {
    await api(`/timeline/${timelineId}/milestone/${milestoneIndex}`, { method: 'PUT' });
    showToast('Milestone completed! 🎉', 'success');
    loadTimelines();
  } catch (err) {}
}

loadCareers();
loadTimelines();
