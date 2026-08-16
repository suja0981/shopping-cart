// Shop Page Logic - MeShop
document.addEventListener('DOMContentLoaded', () => {
  // 1. Auth Guard: Ensure user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser || !currentUser.token) {
    window.location.href = '../login/index.html';
    return;
  }

  // DOM Elements
  const productsGrid = document.getElementById('products-grid');
  const productsCountEl = document.getElementById('products-count');
  const searchInput = document.getElementById('search-input');
  const categoryTabs = document.getElementById('category-tabs');
  const sortSelect = document.getElementById('sort-select');
  const ratingRange = document.getElementById('rating-range');
  const ratingVal = document.getElementById('rating-val');
  const priceRange = document.getElementById('price-range');
  const priceVal = document.getElementById('price-val');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const cartCountEl = document.getElementById('cart-count');

  // Colors & Sizes palette for synthetic enrichment
  const ALL_COLORS = ['red', 'blue', 'green', 'black', 'white'];
  const ALL_SIZES = ['S', 'M', 'L', 'XL'];

  let allProducts = [];
  let currentCategory = 'all';

  // Helper to sync Cart Badge
  function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cartCountEl) {
      cartCountEl.textContent = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    }
  }
  updateCartBadge();

  // 2. Fetch Products from FakeStoreAPI
  async function fetchProducts() {
    productsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
        <i class="fa-solid fa-spinner fa-spin" style="font-size: 2rem; margin-bottom: 1rem;"></i>
        <p>Loading products from FakeStoreAPI...</p>
      </div>
    `;

    try {
      const res = await fetch('https://fakestoreapi.com/products');
      if (!res.ok) throw new Error('Failed to fetch product data');
      const data = await res.json();

      // Enrich items with synthetic colors & sizes based on item ID for consistent filtering
      allProducts = data.map((item) => {
        const colorIndex = item.id % ALL_COLORS.length;
        const assignedColors = [ALL_COLORS[colorIndex], ALL_COLORS[(colorIndex + 2) % ALL_COLORS.length]];
        const assignedSizes = item.category.includes('clothing') ? ['S', 'M', 'L', 'XL'] : [];

        return {
          ...item,
          colors: assignedColors,
          sizes: assignedSizes
        };
      });

      applyFiltersAndRender();
    } catch (error) {
      console.error('Error fetching products:', error);
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--danger);">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 1rem;"></i>
          <p>Failed to load products. Please check your connection and try again.</p>
        </div>
      `;
    }
  }

  // 3. Render Product Cards to DOM
  function renderProducts(products) {
    productsCountEl.textContent = `Showing ${products.length} product${products.length === 1 ? '' : 's'}`;

    if (products.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
          <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-light);"></i>
          <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-main);">No Products Found</h3>
          <p>Try adjusting your search query, price slider, or filter options.</p>
        </div>
      `;
      return;
    }

    productsGrid.innerHTML = products
      .map((product) => {
        const colorsHtml = product.colors && product.colors.length > 0 
          ? `Colors: ${product.colors.map(c => c.charAt(0).toUpperCase() + c.slice(1)).join(', ')}` 
          : '';
        const sizesHtml = product.sizes && product.sizes.length > 0 
          ? `Sizes: ${product.sizes.join(', ')}` 
          : '';

        return `
          <article class="product-card" data-id="${product.id}">
            <div class="product-image-box">
              <span class="product-category-tag">${product.category}</span>
              <img src="${product.image}" alt="${product.title}" loading="lazy">
            </div>
            <div class="product-details">
              <h3 class="product-title" title="${product.title}">${product.title}</h3>
              <div class="product-meta-row">
                <span class="product-price">$${product.price.toFixed(2)}</span>
                <div class="product-rating">
                  <i class="fa-solid fa-star"></i>
                  <span>${product.rating ? product.rating.rate : '4.0'} (${product.rating ? product.rating.count : '0'})</span>
                </div>
              </div>
              <div class="product-sizes-colors">
                ${sizesHtml ? `<span>${sizesHtml}</span>` : ''}
                ${colorsHtml ? `<span>${colorsHtml}</span>` : ''}
              </div>
              <button class="btn-add-cart" data-id="${product.id}">
                <i class="fa-solid fa-cart-plus"></i> Add to Cart
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // 4. Combined Filter and Sort Engine
  function applyFiltersAndRender() {
    let filtered = [...allProducts];

    // A. Category Filter
    if (currentCategory !== 'all') {
      filtered = filtered.filter(
        (item) => item.category.toLowerCase() === currentCategory.toLowerCase()
      );
    }

    // B. Search Keyword Filter
    const searchTerm = searchInput.value.trim().toLowerCase();
    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(searchTerm) ||
          item.description.toLowerCase().includes(searchTerm) ||
          item.category.toLowerCase().includes(searchTerm)
      );
    }

    // C. Rating Filter
    const minRating = parseFloat(ratingRange.value) || 0;
    if (minRating > 0) {
      filtered = filtered.filter(
        (item) => item.rating && item.rating.rate >= minRating
      );
    }

    // D. Price Filter
    const maxPrice = parseFloat(priceRange.value) || 1000;
    filtered = filtered.filter((item) => item.price <= maxPrice);

    // E. Colors Filter (Checkboxes)
    const selectedColors = Array.from(
      document.querySelectorAll('#color-filters input[name="color"]:checked')
    ).map((cb) => cb.value.toLowerCase());

    if (selectedColors.length > 0) {
      filtered = filtered.filter((item) =>
        item.colors && item.colors.some((c) => selectedColors.includes(c.toLowerCase()))
      );
    }

    // F. Sizes Filter (Checkboxes)
    const selectedSizes = Array.from(
      document.querySelectorAll('#size-filters input[name="size"]:checked')
    ).map((cb) => cb.value);

    if (selectedSizes.length > 0) {
      filtered = filtered.filter((item) =>
        item.sizes && item.sizes.some((s) => selectedSizes.includes(s))
      );
    }

    // G. Sorting
    const sortValue = sortSelect.value;
    if (sortValue === 'price-low-high') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high-low') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'rating-high-low') {
      filtered.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
    } else if (sortValue === 'name-a-z') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    renderProducts(filtered);
  }

  // 5. Add to Cart Handler
  function addToCart(productId) {
    const product = allProducts.find((p) => p.id === parseInt(productId));
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingIndex = cart.findIndex((item) => item.id === product.id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity = (cart[existingIndex].quantity || 1) + 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        category: product.category,
        quantity: 1,
        selectedSize: product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Standard',
        selectedColor: product.colors && product.colors.length > 0 ? product.colors[0] : 'Default'
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();

    // Temporary button state change to show feedback
    const btn = document.querySelector(`.btn-add-cart[data-id="${productId}"]`);
    if (btn) {
      const originalText = btn.innerHTML;
      btn.innerHTML = `<i class="fa-solid fa-check"></i> Added!`;
      btn.style.backgroundColor = 'var(--success)';
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.backgroundColor = '';
      }, 1000);
    }
  }

  // 6. Event Listeners

  // Search input
  searchInput.addEventListener('input', applyFiltersAndRender);

  // Category filter tabs
  categoryTabs.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
      document.querySelectorAll('.filter-btn').forEach((btn) => btn.classList.remove('active'));
      e.target.classList.add('active');
      currentCategory = e.target.getAttribute('data-category');
      applyFiltersAndRender();
    }
  });

  // Checkbox filters (colors & sizes)
  document.querySelectorAll('#color-filters input, #size-filters input').forEach((cb) => {
    cb.addEventListener('change', applyFiltersAndRender);
  });

  // Rating range slider
  ratingRange.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    ratingVal.textContent = val === 0 ? '0 ★ & above' : `${val} ★ & above`;
    applyFiltersAndRender();
  });

  // Price range slider
  priceRange.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    priceVal.textContent = `Up to $${val}`;
    applyFiltersAndRender();
  });

  // Sort dropdown
  sortSelect.addEventListener('change', applyFiltersAndRender);

  // Clear filters button
  clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    currentCategory = 'all';
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-category') === 'all');
    });

    document.querySelectorAll('#color-filters input, #size-filters input').forEach((cb) => {
      cb.checked = false;
    });

    ratingRange.value = 0;
    ratingVal.textContent = '0 ★ & above';

    priceRange.value = 1000;
    priceVal.textContent = 'Up to $1000';

    sortSelect.value = 'default';

    applyFiltersAndRender();
  });

  // Delegated click listener for 'Add to Cart' buttons
  productsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add-cart');
    if (btn) {
      const productId = btn.getAttribute('data-id');
      addToCart(productId);
    }
  });

  // Initial Load
  fetchProducts();
});
