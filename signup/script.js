// Signup Logic - MeShop
document.addEventListener('DOMContentLoaded', () => {
  // If user is already logged in, redirect them directly to shop
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (currentUser && currentUser.token) {
    window.location.href = '../shop/index.html';
    return;
  }

  const form = document.getElementById('signup-form');
  const firstNameInput = document.getElementById('first-name');
  const lastNameInput = document.getElementById('last-name');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirm-password');
  const messageEl = document.getElementById('auth-message');

  // Helper function to show alerts/messages
  function showMessage(text, type = 'error') {
    messageEl.textContent = text;
    messageEl.className = `auth-message ${type}`;
    messageEl.style.display = 'block';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // 1. Check for empty fields
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      showMessage('Please fill in all the required fields.', 'error');
      return;
    }

    // 2. Check if password and confirm password match
    if (password !== confirmPassword) {
      showMessage('Passwords do not match! Please check again.', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage('Password must be at least 6 characters long.', 'error');
      return;
    }

    // 3. Retrieve users array from localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];

    // 4. Check if email is already registered
    const userExists = users.some(u => u.email === email);
    if (userExists) {
      showMessage('An account with this email already exists. Please login.', 'error');
      return;
    }

    // 5. Create new user and save to localStorage
    const newUser = {
      firstName,
      lastName,
      email,
      password
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // 6. Show success feedback and redirect to login page
    showMessage('Account created successfully! Redirecting to login...', 'success');
    form.reset();

    setTimeout(() => {
      window.location.href = '../login/index.html';
    }, 1500);
  });
});
