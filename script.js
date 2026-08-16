// MeShop - Home / Global Scripts
document.addEventListener('DOMContentLoaded', () => {
  // Update cart badge from localStorage if items exist
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const cartCountEl = document.getElementById('cart-count');
  if (cartCountEl) {
    cartCountEl.textContent = cart.length;
  }

  // Check login state to update nav links (optional starter)
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const navLogin = document.getElementById('nav-login');
  const navSignup = document.getElementById('nav-signup');
  const navProfile = document.getElementById('nav-profile');

  if (currentUser) {
    if (navLogin) navLogin.parentElement.style.display = 'none';
    if (navSignup) navSignup.parentElement.style.display = 'none';
  } else {
    if (navProfile) navProfile.parentElement.style.display = 'none';
  }
});
