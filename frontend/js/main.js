// ANGIE MABATI - Main JavaScript

// Cart Management
const CART_KEY = 'angie_mabati_cart';

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const countElements = document.querySelectorAll('#cart-count');
  countElements.forEach(el => el.textContent = count);
}

// Format price
function formatPrice(price) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0
  }).format(price);
}

// Load featured products on homepage
async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  try {
    const response = await fetch('http://localhost:5000/api/products');
    const products = await response.json();
    
    // Show first 3 products as featured
    const featured = products.slice(0, 3);
    container.innerHTML = featured.map(product => createProductCard(product)).join('');
  } catch (error) {
    console.error('Failed to load products:', error);
  }
}

// Load all products on products page
async function loadAllProducts() {
  const container = document.getElementById('products-grid');
  if (!container) return;

  try {
    const response = await fetch('http://localhost:5000/api/products');
    const products = await response.json();
    
    container.innerHTML = products.map(product => createProductCard(product)).join('');
  } catch (error) {
    console.error('Failed to load products:', error);
  }
}

// Create product card HTML
function createProductCard(product) {
    const imageSrc = product.image.startsWith('http') ? product.image : `http://localhost:5000/${product.image}`;
  return `
    <div class="product-card">
      <img src="${imageSrc}" alt="${product.name}" class="product-image">
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">${formatPrice(product.price)}</div>
        <div class="product-unit">${product.unit}</div>
        <p class="product-description">${product.description.substring(0, 100)}...</p>
        <a href="product-details.html?id=${product.id}" class="btn-small">View Details</a>
      </div>
    </div>
  `;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  
  // Load appropriate content based on current page
  const path = window.location.pathname;
  if (path.includes('index.html') || path === '/') {
    loadFeaturedProducts();
  } else if (path.includes('products.html')) {
    loadAllProducts();
  }
});