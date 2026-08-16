// Login Logic - MeShop
document.addEventListener('DOMContentLoaded', () => {
  // If user is already logged in, redirect directly to shop
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser && currentUser.token) {
    window.location.href = '../shop/index.html';
    return;
  }

  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const messageEl = document.getElementById('auth-message');

  // Helper function to show alerts/messages
  function showMessage(text, type = 'error') {
    messageEl.textContent = text;
    messageEl.className = `auth-message ${type}`;
    messageEl.style.display = 'block';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    // 1. Basic validation
    if (!email || !password) {
      showMessage('Please fill in both email and password.', 'error');
      return;
    }

    // 2. Fetch users from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];

    if (users.length === 0) {
      showMessage('No accounts found. Please sign up first.', 'error');
      return;
    }

    // 3. Find matching user
    const matchedUser = users.find(
      (user) => user.email === email && user.password === password
    );

    if (!matchedUser) {
      showMessage('Invalid email or password. Please try again.', 'error');
      return;
    }

    // 4. Generate random auth token (16+ chars)
    const token =
      Math.random().toString(36).substring(2) +
      Date.now().toString(36) +
      Math.random().toString(36).substring(2);

    // 5. Store current active session in localStorage
    const sessionUser = {
      firstName: matchedUser.firstName,
      lastName: matchedUser.lastName,
      email: matchedUser.email,
      token: token
    };

    localStorage.setItem('currentUser', JSON.stringify(sessionUser));

    // 6. Show success feedback & redirect
    showMessage('Login successful! Redirecting to shop...', 'success');
    form.reset();

    setTimeout(() => {
      window.location.href = '../shop/index.html';
    }, 1200);
  });
});
