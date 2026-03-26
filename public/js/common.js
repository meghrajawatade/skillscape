// ─── SkillScape Common Utilities ───────────────────

const API_BASE = '/api';

// ─── Auth Helpers ──────────────────────────────────
function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch { return null; }
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = '/login';
    return false;
  }
  return true;
}

function logout() {
  localStorage.removeItem('token');
  window.location.href = '/login';
}

// ─── API Fetch Wrapper ────────────────────────────
async function api(endpoint, options = {}) {
  showLoading();
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options
  };
  const token = getToken();
  if (token) config.headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();
    hideLoading();
    if (!res.ok) {
      showToast(data.error || 'Something went wrong', 'error');
      throw new Error(data.error);
    }
    return data;
  } catch (err) {
    hideLoading();
    if (err.message === 'Failed to fetch') {
      showToast('Network error. Check your connection.', 'error');
    }
    throw err;
  }
}

// ─── Toast Notifications ──────────────────────────
function initToasts() {
  if (!document.querySelector('.toast-container')) {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
}

function showToast(message, type = 'info') {
  initToasts();
  const container = document.querySelector('.toast-container');
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.classList.add('removing'); setTimeout(() => this.parentElement.remove(), 300)">✕</button>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

// ─── Loading Spinner ──────────────────────────────
function showLoading() {
  if (document.querySelector('.loading-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.innerHTML = '<div class="spinner"></div>';
  document.body.appendChild(overlay);
}

function hideLoading() {
  const overlay = document.querySelector('.loading-overlay');
  if (overlay) overlay.remove();
}

// ─── Page Transition ──────────────────────────────
function initPageTransition() {
  document.body.classList.add('page-enter');
}

// ─── Sidebar ──────────────────────────────────────
function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const hamburger = document.querySelector('.hamburger');
  const overlay = document.querySelector('.sidebar-overlay');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay?.classList.toggle('show');
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });
  }

  // Highlight active nav link
  const currentPath = window.location.pathname.replace('.html', '').replace('/', '') || 'dashboard';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href')?.replace('.html', '').replace('/', '') || '';
    if (href === currentPath || (currentPath === '' && href === 'dashboard')) {
      link.classList.add('active');
    }
  });
}

// ─── Render Sidebar ───────────────────────────────
function renderSidebar(activePage) {
  const user = getUser();
  const isAdmin = user?.role === 'admin';
  
  return `
    <div class="sidebar-overlay"></div>
    <aside class="sidebar">
      <div class="sidebar-header">
        <span style="font-size: 1.5rem;">🚀</span>
        <span class="sidebar-logo">SkillScape</span>
      </div>
      <nav class="sidebar-nav">
        <a href="/dashboard" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">
          <span class="nav-icon">📊</span> Dashboard
        </a>
        <a href="/skills" class="nav-link ${activePage === 'skills' ? 'active' : ''}">
          <span class="nav-icon">🎯</span> Skills
        </a>
        <a href="/career-explorer" class="nav-link ${activePage === 'career-explorer' ? 'active' : ''}">
          <span class="nav-icon">🌐</span> Career Explorer
        </a>
        <a href="/simulator" class="nav-link ${activePage === 'simulator' ? 'active' : ''}">
          <span class="nav-icon">⏳</span> Simulator
        </a>
        <a href="/leaderboard" class="nav-link ${activePage === 'leaderboard' ? 'active' : ''}">
          <span class="nav-icon">🏆</span> Leaderboard
        </a>
        <a href="/achievements" class="nav-link ${activePage === 'achievements' ? 'active' : ''}">
          <span class="nav-icon">🏅</span> Achievements
        </a>
        ${isAdmin ? `
        <a href="/admin" class="nav-link ${activePage === 'admin' ? 'active' : ''}">
          <span class="nav-icon">⚙️</span> Admin Panel
        </a>` : ''}
      </nav>
      <div class="sidebar-footer">
        <a href="#" class="nav-link" onclick="logout(); return false;">
          <span class="nav-icon">🚪</span> Logout
        </a>
        <div style="padding: 8px 16px; font-size: 0.8rem; color: var(--muted);">
          ${user?.name || 'User'}
        </div>
      </div>
    </aside>
  `;
}

// ─── Init Common ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initPageTransition();
  initToasts();
  initSidebar();
});
