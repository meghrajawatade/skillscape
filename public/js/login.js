document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('token', data.token);
    showToast('Welcome back! 🎉', 'success');
    setTimeout(() => window.location.href = '/dashboard', 800);
  } catch (err) {
    // Error already shown by api()
  }
});
