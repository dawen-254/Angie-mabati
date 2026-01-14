// ANGIE MABATI - Products Page with Filtering

let allProducts = [];
let currentFilters = {
  type: '',
  gauge: '',
  color: ''
};
let debounceTimer;

// Configuration
const CONFIG = {
  API_URL: 'http://localhost:5000/api/products',
  DEBOUNCE_DELAY: 300,
  MAX_DESCRIPTION_LENGTH: 80
};

// Load products with better error handling and loading states
async function loadAllProducts() {
  const container = document.getElementById('products-grid');
  if (!container) {
    console.error('Products grid container not found');
    return;
  }

  try {
    // Show loading state
    container.innerHTML = `
      <div class="loading-state" style="grid-column: 1/-1; text-align: center; padding: 40px;">
        <div class="spinner"></div>
        <p>Loading products...</p>
      </div>
    `;

    // Add spinner styles dynamically
    addSpinnerStyles();

    const response = await fetch(CONFIG.API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    allProducts = await response.json();
    
    if (!Array.isArray(allProducts) || allProducts.length === 0) {
      throw new Error('No products available');
    }
    
    initializeFilters(allProducts);
    renderFilteredProducts(allProducts);
    updateResultCount(allProducts.length);
    
  } catch (error) {
    console.error('Failed to load products:', error);
    showErrorState(error.message);
  }
}

// Add spinner CSS dynamically
function addSpinnerStyles() {
  if (!document.getElementById('spinner-styles')) {
    const style = document.createElement('style');
    style.id = 'spinner-styles';
    style.textContent = `
      .spinner {
        border: 4px solid rgba(0, 0, 0, 0.1);
        border-radius: 50%;
        border-top: 4px solid var(--primary-color);
        width: 40px;
        height: 40px;
        animation: spin 1s linear infinite;
        margin: 0 auto 15px;
      }
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      .loading-state {
        color: var(--text-light);
      }
      .skeleton-card {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
        border-radius: 8px;
        min-height: 300px;
      }
      @keyframes loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

// Initialize filters with better data handling
function initializeFilters(products) {
  try {
    // Get unique filter values and sort them
    const types = [...new Set(products.map(p => p.type || '').filter(Boolean))].sort();
    const gauges = [...new Set(products.map(p => p.gauge || '').filter(Boolean))].sort((a, b) => {
      const numA = parseFloat(a);
      const numB = parseFloat(b);
      return isNaN(numA) || isNaN(numB) ? a.localeCompare(b) : numA - numB;
    });
    
    // Get all unique colors
    const allColors = [...new Set(
      products.flatMap(p => Array.isArray(p.colors) ? p.colors : [])
    )].filter(Boolean).sort();
    
    // Populate filter dropdowns
    populateFilter('type-filter', types, 'All Types');
    populateFilter('gauge-filter', gauges, 'All Gauges');
    populateFilter('color-filter', allColors, 'All Colors');
    
    // Add event listeners with debouncing for better performance
    ['type-filter', 'gauge-filter', 'color-filter'].forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.addEventListener('change', debounceApplyFilters);
      }
    });
    
    const clearBtn = document.getElementById('clear-filters');
    if (clearBtn) {
      clearBtn.addEventListener('click', clearFilters);
    }
    
  } catch (error) {
    console.error('Error initializing filters:', error);
  }
}

// Populate filter with better formatting
function populateFilter(filterId, values, defaultLabel = 'All') {
  const select = document.getElementById(filterId);
  if (!select) return;
  
  // Clear existing options except the default
  select.innerHTML = `<option value="">${defaultLabel}</option>`;
  
  values.forEach(value => {
    if (value) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = formatFilterLabel(value);
      select.appendChild(option);
    }
  });
}

// Format filter labels with better capitalization
function formatFilterLabel(str) {
  if (!str) return '';
  
  return str
    .replace(/-/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Debounced filter application for better performance
function debounceApplyFilters() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(applyFilters, CONFIG.DEBOUNCE_DELAY);
}

// Apply filters with better logic
function applyFilters() {
  try {
    currentFilters = {
      type: document.getElementById('type-filter')?.value || '',
      gauge: document.getElementById('gauge-filter')?.value || '',
      color: document.getElementById('color-filter')?.value || ''
    };
    
    const filtered = allProducts.filter(product => {
      // Type filter
      if (currentFilters.type && product.type !== currentFilters.type) {
        return false;
      }
      
      // Gauge filter
      if (currentFilters.gauge && product.gauge !== currentFilters.gauge) {
        return false;
      }
      
      // Color filter - handle both array and string colors
      if (currentFilters.color) {
        const productColors = Array.isArray(product.colors) ? product.colors : [product.colors];
        if (!productColors.includes(currentFilters.color)) {
          return false;
        }
      }
      
      return true;
    });
    
    renderFilteredProducts(filtered);
    updateResultCount(filtered.length);
    
    // Update URL for sharing (optional)
    updateUrlWithFilters();
    
  } catch (error) {
    console.error('Error applying filters:', error);
  }
}

// Update result count display
function updateResultCount(count) {
  const countElement = document.getElementById('result-count');
  if (countElement) {
    countElement.textContent = `${count} product${count !== 1 ? 's' : ''} found`;
  }
}

// Render filtered products with skeleton loading
function renderFilteredProducts(products) {
  const container = document.getElementById('products-grid');
  if (!container) return;
  
  if (products.length === 0) {
    container.innerHTML = `
      <div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-light);">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="margin-bottom: 20px;">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="8" y1="11" x2="16" y2="11"></line>
        </svg>
        <h3>No products found</h3>
        <p>Try adjusting your filters or clear them to see all products.</p>
        <button onclick="clearFilters()" class="btn" style="margin-top: 15px;">
          Clear All Filters
        </button>
      </div>
    `;
    return;
  }
  
  // Create document fragment for better performance
  const fragment = document.createDocumentFragment();
  
  products.forEach(product => {
    const productCard = createProductCard(product);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = productCard;
    fragment.appendChild(tempDiv.firstElementChild);
  });
  
  // Clear and append in one operation
  container.innerHTML = '';
  container.appendChild(fragment);
  
  // Add lazy loading to images
  const images = container.querySelectorAll('img.product-image');
  images.forEach(img => {
    img.loading = 'lazy';
  });
}

// Clear filters with animation feedback
function clearFilters() {
  const filters = ['type-filter', 'gauge-filter', 'color-filter'];
  
  // Animate clear
  filters.forEach(id => {
    const select = document.getElementById(id);
    if (select) {
      select.style.transform = 'scale(0.95)';
      select.value = '';
      setTimeout(() => {
        select.style.transform = 'scale(1)';
      }, 150);
    }
  });
  
  currentFilters = { type: '', gauge: '', color: '' };
  renderFilteredProducts(allProducts);
  updateResultCount(allProducts.length);
  
  // Clear URL filters
  window.history.pushState({}, '', window.location.pathname);
}

// Enhanced product card creation
function createProductCard(product) {
  const description = product.description 
    ? (product.description.length > CONFIG.MAX_DESCRIPTION_LENGTH 
        ? product.description.substring(0, CONFIG.MAX_DESCRIPTION_LENGTH) + '...' 
        : product.description)
    : 'No description available';
  
  const imageUrl = product.image 
    ? `http://localhost:5000${product.image}`
    : 'https://via.placeholder.com/300x200?text=No+Image';
  
  const productUrl = `product-details.html?id=${encodeURIComponent(product.id)}`;
  
  return `
    <div class="product-card" data-type="${product.type || ''}" data-gauge="${product.gauge || ''}" data-id="${product.id}">
      <div class="product-image-container">
        <img 
          src="${imageUrl}" 
          alt="${product.name || 'Product Image'}"
          class="product-image"
          loading="lazy"
          onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Available'"
        />
        ${product.colors && product.colors.length > 0 ? `
          <div class="color-indicators">
            ${product.colors.slice(0, 3).map(color => `
              <span class="color-dot" style="background-color: ${getColorHex(color)}" title="${formatFilterLabel(color)}"></span>
            `).join('')}
            ${product.colors.length > 3 ? `<span class="color-more">+${product.colors.length - 3}</span>` : ''}
          </div>
        ` : ''}
      </div>

      <div class="product-info">
        <h3 class="product-title">${product.name || 'Unnamed Product'}</h3>
        <div class="product-meta">
          <span class="price">Ksh ${formatPrice(product.price)}</span>
          <span class="unit">${product.unit || 'per unit'}</span>
        </div>
        <div class="product-tags">
          ${product.type ? `<span class="tag tag-type">${formatFilterLabel(product.type)}</span>` : ''}
          ${product.gauge ? `<span class="tag tag-gauge">${product.gauge} Gauge</span>` : ''}
        </div>
        <p class="description">${description}</p>
        <div class="product-actions">
          <a href="${productUrl}" class="btn btn-primary">
            View Details
          </a>
          <button class="btn-icon" onclick="addToWishlist('${product.id}')" aria-label="Add to wishlist">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Helper functions
function formatPrice(price) {
  return parseFloat(price || 0).toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getColorHex(colorName) {
  const colorMap = {
    red: '#ff4444',
    blue: '#4444ff',
    green: '#44ff44',
    black: '#000000',
    white: '#ffffff',
    gray: '#888888',
    brown: '#8b4513',
    silver: '#c0c0c0',
    charcoal: '#36454f',
    terracotta: '#e2725b'
  };
  return colorMap[colorName.toLowerCase()] || '#cccccc';
}

// Error state display
function showErrorState(message = 'Failed to load products') {
  const container = document.getElementById('products-grid');
  if (!container) return;
  
  container.innerHTML = `
    <div class="error-state" style="grid-column: 1/-1; text-align: center; padding: 40px; color: #dc3545;">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="margin-bottom: 20px;">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <h3>Unable to Load Products</h3>
      <p>${message}</p>
      <button onclick="loadAllProducts()" class="btn" style="margin-top: 15px;">
        Try Again
      </button>
    </div>
  `;
}

// Update URL with current filters (optional feature)
function updateUrlWithFilters() {
  if (!window.history.replaceState) return;
  
  const params = new URLSearchParams();
  if (currentFilters.type) params.set('type', currentFilters.type);
  if (currentFilters.gauge) params.set('gauge', currentFilters.gauge);
  if (currentFilters.color) params.set('color', currentFilters.color);
  
  const queryString = params.toString();
  const newUrl = queryString 
    ? `${window.location.pathname}?${queryString}`
    : window.location.pathname;
  
  window.history.replaceState({}, '', newUrl);
}

// Load filters from URL on page load
function loadFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  
  const type = params.get('type');
  const gauge = params.get('gauge');
  const color = params.get('color');
  
  if (type) document.getElementById('type-filter').value = type;
  if (gauge) document.getElementById('gauge-filter').value = gauge;
  if (color) document.getElementById('color-filter').value = color;
}

// Wishlist function placeholder
function addToWishlist(productId) {
  // Implement wishlist functionality
  console.log('Added to wishlist:', productId);
  // You could add toast notification here
}

// Initialize on page load with URL filter parsing
document.addEventListener('DOMContentLoaded', () => {
  loadAllProducts();
  
  // Parse URL filters after products are loaded
  setTimeout(() => {
    loadFiltersFromUrl();
    applyFilters();
  }, 500);
});