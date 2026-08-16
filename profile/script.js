// Profile Logic - MeShop
document.addEventListener('DOMContentLoaded', () => {
  // 1. Auth Guard: Ensure user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser || !currentUser.token) {
    window.location.href = '../login/index.html';
    return;
  }

  // DOM Elements
  const userDisplayName = document.getElementById('user-display-name');
  const userDisplayEmail = document.getElementById('user-display-email');
  const profileAvatar = document.getElementById('profile-avatar');
  const profileForm = document.getElementById('profile-form');
  const firstNameInput = document.getElementById('profile-first-name');
  const lastNameInput = document.getElementById('profile-last-name');
  const emailInput = document.getElementById('profile-email');
  const oldPasswordInput = document.getElementById('old-password');
  const newPasswordInput = document.getElementById('new-password');
  const confirmNewPasswordInput = document.getElementById('confirm-new-password');
  const messageEl = document.getElementById('profile-message');
  const logoutBtn = document.getElementById('logout-btn');
  const cartCountEl = document.getElementById('cart-count');

  // Update Cart Badge in Navbar
  function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalCount = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    if (cartCountEl) {
      cartCountEl.textContent = totalCount;
    }
  }
  updateCartBadge();

  // Helper to show alert messages
  function showMessage(text, type = 'error') {
    messageEl.textContent = text;
    messageEl.className = `auth-message ${type}`;
    messageEl.style.display = 'block';

    setTimeout(() => {
      if (type === 'success') {
        messageEl.style.display = 'none';
      }
    }, 4000);
  }

  // 2. Pre-fill Profile Info from LocalStorage
  function loadUserProfile() {
    const fullName = `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'User';
    userDisplayName.textContent = fullName;
    userDisplayEmail.textContent = currentUser.email || '';
    
    firstNameInput.value = currentUser.firstName || '';
    lastNameInput.value = currentUser.lastName || '';
    emailInput.value = currentUser.email || '';

    // Generate avatar initials (e.g. "JD")
    const initials = `${(currentUser.firstName || 'U')[0]}${(currentUser.lastName || '')[0] || ''}`.toUpperCase();
    if (profileAvatar) {
      profileAvatar.textContent = initials;
    }
  }

  loadUserProfile();

  // 3. Handle Save Changes / Profile Update
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const newFirstName = firstNameInput.value.trim();
    const newLastName = lastNameInput.value.trim();
    const oldPassword = oldPasswordInput.value;
    const newPassword = newPasswordInput.value;
    const confirmNewPassword = confirmNewPasswordInput.value;

    if (!newFirstName || !newLastName) {
      showMessage('First Name and Last Name cannot be empty.', 'error');
      return;
    }

    // Retrieve users list
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex((u) => u.email === currentUser.email);

    if (userIndex === -1) {
      showMessage('User account record not found. Please log in again.', 'error');
      return;
    }

    const currentStoredUser = users[userIndex];

    // Check if user is attempting to change password
    const isChangingPassword = oldPassword || newPassword || confirmNewPassword;

    if (isChangingPassword) {
      if (!oldPassword || !newPassword || !confirmNewPassword) {
        showMessage('To change your password, please fill in all 3 password fields.', 'error');
        return;
      }

      if (oldPassword !== currentStoredUser.password) {
        showMessage('Incorrect current/old password.', 'error');
        return;
      }

      if (newPassword !== confirmNewPassword) {
        showMessage('New Password and Confirm New Password do not match.', 'error');
        return;
      }

      if (newPassword.length < 6) {
        showMessage('New password must be at least 6 characters long.', 'error');
        return;
      }

      // Update password in user record
      currentStoredUser.password = newPassword;
    }

    // Update names
    currentStoredUser.firstName = newFirstName;
    currentStoredUser.lastName = newLastName;
    users[userIndex] = currentStoredUser;
    localStorage.setItem('users', JSON.stringify(users));

    // Update session data
    currentUser.firstName = newFirstName;
    currentUser.lastName = newLastName;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    // Update UI
    loadUserProfile();

    // Reset password inputs
    oldPasswordInput.value = '';
    newPasswordInput.value = '';
    confirmNewPasswordInput.value = '';

    showMessage('Profile updated successfully!', 'success');
  });

  // 4. Handle Logout
  logoutBtn.addEventListener('click', () => {
    const confirmLogout = confirm('Are you sure you want to log out?');
    if (confirmLogout) {
      localStorage.removeItem('currentUser');
      window.location.href = '../login/index.html';
    }
  });
});
