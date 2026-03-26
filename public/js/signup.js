const skillsList = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Angular', 'Vue.js', 'Node.js',
  'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Swift', 'Kotlin', 'Ruby', 'PHP',
  'SQL', 'MongoDB', 'PostgreSQL', 'Redis',
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP',
  'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform',
  'Git', 'CI/CD', 'Linux', 'REST APIs', 'GraphQL',
  'Figma', 'Adobe XD', 'Data Visualization', 'Tableau',
  'Agile', 'Scrum', 'Communication', 'Leadership', 'Product Strategy'
];

const selectedSkills = new Set();

function renderSkillSelect() {
  const container = document.getElementById('skill-select');
  container.innerHTML = skillsList.map(skill => `
    <div class="multi-select-item ${selectedSkills.has(skill) ? 'selected' : ''}" 
         onclick="toggleSkill('${skill}', this)">
      ${skill}
    </div>
  `).join('');
}

function toggleSkill(skill, el) {
  if (selectedSkills.has(skill)) {
    selectedSkills.delete(skill);
    el.classList.remove('selected');
  } else {
    selectedSkills.add(skill);
    el.classList.add('selected');
  }
}

document.getElementById('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const currentRole = document.getElementById('currentRole').value;

  try {
    const data = await api('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, currentRole, skills: [...selectedSkills] })
    });
    localStorage.setItem('token', data.token);
    showToast('Account created! Welcome to SkillScape! 🚀', 'success');
    setTimeout(() => window.location.href = '/dashboard', 1000);
  } catch (err) {
    // Error already shown by api()
  }
});

renderSkillSelect();
