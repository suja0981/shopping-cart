// Cart & Checkout Logic - MeShop
document.addEventListener('DOMContentLoaded', () => {
  // 1. Auth Guard: Ensure user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser || !currentUser.token) {
    window.location.href = '../login/index.html';
    return;
  }

  // DOM Elements
  const cartItemsContainer = document.getElementById('cart-items-container');
  const emptyCartMsg = document.getElementById('empty-cart-msg');
  const subtotalEl = document.getElementById('subtotal-amount');
  const taxEl = document.getElementById('tax-amount');
  const totalEl = document.getElementById('total-amount');
  const checkoutBtn = document.getElementById('checkout-btn');
  const cartCountEl = document.getElementById('cart-count');

  let currentTotalPayable = 0;

  // Update Cart Badge in Navbar
  function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalCount = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    if (cartCountEl) {
      cartCountEl.textContent = totalCount;
    }
  }

  // 2. Render Cart Items & Calculate Summary
  function renderCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartBadge();

    // Check if cart is empty
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '';
      if (emptyCartMsg) {
        cartItemsContainer.appendChild(emptyCartMsg);
        emptyCartMsg.style.display = 'flex';
      }
      subtotalEl.textContent = '$0.00';
      taxEl.textContent = '$0.00';
      totalEl.textContent = '$0.00';
      currentTotalPayable = 0;
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.style.cursor = 'not-allowed';
      return;
    }

    // Enable checkout button
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.cursor = 'pointer';

    // Calculate Subtotal
    let subtotal = 0;
    let itemsHtml = '';

    cart.forEach((item) => {
      const quantity = item.quantity || 1;
      const itemTotal = item.price * quantity;
      subtotal += itemTotal;

      itemsHtml += `
        <article class="cart-item-card" data-id="${item.id}">
          <div class="cart-item-image">
            <img src="${item.image}" alt="${item.title}">
          </div>
          <div class="cart-item-info">
            <h4>${item.title}</h4>
            <p class="cart-item-meta">
              Qty: <strong>${quantity}</strong> | 
              Size: <strong>${item.selectedSize || 'M'}</strong> | 
              Color: <strong>${item.selectedColor || 'Black'}</strong>
            </p>
            <span class="cart-item-price">$${itemTotal.toFixed(2)} ($${item.price.toFixed(2)} each)</span>
          </div>
          <div class="cart-item-actions">
            <button class="btn-remove-item" data-id="${item.id}">
              <i class="fa-solid fa-trash-can"></i> Remove
            </button>
          </div>
        </article>
      `;
    });

    cartItemsContainer.innerHTML = itemsHtml;

    // Calculate Tax & Total
    const tax = subtotal * 0.05; // 5% tax
    const totalPayable = subtotal + tax;
    currentTotalPayable = totalPayable;

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    taxEl.textContent = `$${tax.toFixed(2)}`;
    totalEl.textContent = `$${totalPayable.toFixed(2)}`;
  }

  // 3. Remove Item from Cart Handler
  function removeItem(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter((item) => item.id !== parseInt(productId));
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  }

  // Event Delegation for Remove Buttons
  cartItemsContainer.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.btn-remove-item');
    if (removeBtn) {
      const productId = removeBtn.getAttribute('data-id');
      removeItem(productId);
    }
  });

  // 4. Razorpay Checkout Integration
  checkoutBtn.addEventListener('click', () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    // Convert total to smallest currency unit (paise/cents: multiplied by 100)
    const amountInUnits = Math.round(currentTotalPayable * 100);

    const options = {
      key: 'rzp_test_TO3XAx0Q2wEm5m',
      amount: amountInUnits,
      currency: 'INR',
      name: 'MeShop Store',
      description: 'Order Payment Checkout',
      image: 'https://cdn-icons-png.flaticon.com/512/3081/3081840.png',
      handler: function (response) {
        // Payment Success Handler
        alert(`🎉 Payment Successful!\nPayment ID: ${response.razorpay_payment_id}\nThank you for your purchase!`);
        // Clear Cart from LocalStorage
        localStorage.removeItem('cart');
        renderCart();
        // Redirect to shop
        setTimeout(() => {
          window.location.href = '../shop/index.html';
        }, 1500);
      },
      prefill: {
        name: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim(),
        email: currentUser.email || 'customer@example.com',
        contact: '9999999999'
      },
      theme: {
        color: '#111827'
      }
    };

    // If Razorpay SDK is loaded, open Razorpay popup
    if (typeof Razorpay !== 'undefined') {
      try {
        const rzp = new Razorpay(options);
        rzp.on('payment.failed', function (response) {
          alert(`Payment Failed: ${response.error?.description || 'Transaction cancelled or failed.'}`);
        });
        rzp.open();
      } catch (err) {
        console.error('Razorpay invocation error:', err);
        // Fallback simulation if domain is restricted
        const confirmPayment = confirm(
          `🛒 Confirm Checkout Simulation?\n\nTotal: $${currentTotalPayable.toFixed(2)}\nItems: ${cart.length}`
        );
        if (confirmPayment) {
          options.handler({ razorpay_payment_id: 'RZP_DEMO_' + Date.now() });
        }
      }
    } else {
      alert('Razorpay Checkout SDK not loaded. Please check your internet connection.');
    }
  });

  // Initial Render
  renderCart();
});
