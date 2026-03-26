if (!requireAuth()) throw new Error('Not authenticated');

document.getElementById('app').insertAdjacentHTML('afterbegin', renderSidebar('skills'));
initSidebar();

let currentRating = 1;
let allSkills = [];

function setRating(val) {
  currentRating = val;
  document.querySelectorAll('#star-rating .star').forEach(s => {
    s.classList.toggle('filled', parseInt(s.dataset.val) <= val);
  });
}

function openAddModal() {
  document.getElementById('modal-title').textContent = 'Add Skill';
  document.getElementById('edit-id').value = '';
  document.getElementById('skill-name').value = '';
  document.getElementById('skill-category').value = 'Programming';
  setRating(1);
  document.getElementById('skill-modal').style.display = 'flex';
}

function openEditModal(skill) {
  document.getElementById('modal-title').textContent = 'Edit Skill';
  document.getElementById('edit-id').value = skill._id;
  document.getElementById('skill-name').value = skill.name;
  document.getElementById('skill-category').value = skill.category;
  setRating(skill.proficiency);
  document.getElementById('skill-modal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('skill-modal').style.display = 'none';
}

document.getElementById('skill-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;
  const name = document.getElementById('skill-name').value;
  const category = document.getElementById('skill-category').value;

  try {
    if (editId) {
      await api(`/skills/${editId}`, {
        method: 'PUT',
        body: JSON.stringify({ proficiency: currentRating, category })
      });
      showToast('Skill updated! ✏️', 'success');
    } else {
      await api('/skills', {
        method: 'POST',
        body: JSON.stringify({ name, category, proficiency: currentRating })
      });
      showToast('Skill added! 🎯', 'success');
    }
    closeModal();
    loadSkills();
  } catch (err) {}
});

async function deleteSkill(id) {
  if (!confirm('Delete this skill?')) return;
  try {
    await api(`/skills/${id}`, { method: 'DELETE' });
    showToast('Skill removed', 'info');
    loadSkills();
  } catch (err) {}
}

async function loadSkills() {
  try {
    allSkills = await api('/skills');
    renderSkills();
  } catch (err) {}
}

function renderSkills() {
  const container = document.getElementById('skills-container');

  if (allSkills.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🎯</div>
        <h3>No skills yet</h3>
        <p>Start by adding your first skill to track your progress and unlock career insights.</p>
        <button class="btn btn-primary" onclick="openAddModal()">+ Add Your First Skill</button>
      </div>
    `;
    return;
  }

  // Group by category
  const grouped = {};
  allSkills.forEach(s => {
    if (!grouped[s.category]) grouped[s.category] = [];
    grouped[s.category].push(s);
  });

  const icons = { 'Programming': '💻', 'AI/ML': '🤖', 'Cloud': '☁️', 'Data': '📊', 'Design': '🎨', 'Soft Skills': '🗣️', 'DevOps': '⚙️', 'Security': '🔒' };

  container.innerHTML = Object.entries(grouped).map(([category, skills]) => `
    <div style="margin-bottom: 16px;">
      <div class="category-header open" onclick="this.classList.toggle('open'); this.nextElementSibling.classList.toggle('open');">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span>${icons[category] || '📦'}</span>
          <span style="font-weight: 600;">${category}</span>
          <span class="tag tag-primary">${skills.length}</span>
        </div>
        <span class="arrow">▼</span>
      </div>
      <div class="category-content open">
        ${skills.map(s => {
          const stars = '★'.repeat(s.proficiency) + '☆'.repeat(5 - s.proficiency);
          const pct = (s.proficiency / 5) * 100;
          return `
            <div class="skill-item glass-card" style="margin-bottom: 8px; padding: 16px;">
              <div style="flex: 1;">
                <div style="font-weight: 600; margin-bottom: 4px;">${s.name}</div>
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span style="color: var(--accent-yellow); letter-spacing: 2px;">${stars}</span>
                  <div class="progress-bar" style="flex: 1; max-width: 200px;">
                    <div class="progress-fill" style="width: ${pct}%"></div>
                  </div>
                </div>
              </div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-ghost btn-sm" onclick='openEditModal(${JSON.stringify(s)})'>✏️</button>
                <button class="btn btn-ghost btn-sm" onclick="deleteSkill('${s._id}')" style="color: var(--accent-red);">🗑️</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');
}

setRating(1);
loadSkills();
