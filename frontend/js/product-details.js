// ANGIE MABATI - Product Details Page

async function loadProductDetails() {
  const container = document.getElementById('product-details-container');
  if (!container) return;

  // Get product ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  if (!productId) {
    container.innerHTML = '<p>Product not found</p>';
    return;
  }

  try {
    const response = await fetch(`http://localhost:5000/api/products/${productId}`);
    const product = await response.json();
    
    if (response.ok) {
      container.innerHTML = createProductDetailsHTML(product);
      
      // Add event listener to add to cart button
      document.getElementById('add-to-cart-btn').addEventListener('click', () => {
        addToCart(product);
      });
    } else {
      container.innerHTML = '<p>Product not found</p>';
    }
  } catch (error) {
    console.error('Failed to load product:', error);
    container.innerHTML = '<p>Error loading product</p>';
  }
}

function createProductDetailsHTML(product) {
  const gauges = product.gauges ? product.gauges.map(g => `<option value="${g}">${g}</option>`).join('') : '';
  const colors = product.colors.map(color => `<option value="${color}">${color}</option>`).join('');
  const lengths = product.lengths.map(length => `<option value="${length}">${length} meters</option>`).join('');
  
  const features = product.features.map(feature => `<li>${feature}</li>`).join('');

  return `
    <div class="product-details">
      <div class="product-gallery">
        <img src="${product.image}" alt="${product.name}">
      </div>
      
      <div class="product-specs">
        <h2>${product.name}</h2>
        <p style="color: var(--text-light); margin-bottom: 1rem;">${product.description}</p>
        
        <div class="product-price" style="font-size: 2rem; margin-bottom: 1rem;">
          ${formatPrice(product.price)}
        </div>
        <div class="product-unit">${product.unit}</div>

        <div class="spec-list">
          <h3 style="margin-bottom: 1rem;">Specifications</h3>
          <div class="spec-item">
            <span class="spec-label">Gauge:</span>
            <span class="spec-value">${product.gauge}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Type:</span>
            <span class="spec-value">${product.type.replace('-', ' ').toUpperCase()}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Material:</span>
            <span class="spec-value">Galvanized Steel</span>
          </div>
        </div>

        <div class="option-group">
          <label for="gauge-select">Gauge:</label>
          <select id="gauge-select">
            ${gauges}
          </select>
        </div>

        <div class="option-group">
          <label for="color-select">Color:</label>
          <select id="color-select">
            ${colors}
          </select>
        </div>

        <div class="option-group">
          <label for="length-select">Length:</label>
          <select id="length-select">
            ${lengths}
          </select>
        </div>

        <div class="option-group">
          <label for="quantity-input">Quantity:</label>
          <input type="number" id="quantity-input" value="1" min="1" style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: 4px;">
        </div>

        <button id="add-to-cart-btn" class="checkout-btn" style="margin-top: 1rem;">
          Add to Cart
        </button>

        <div style="margin-top: 2rem;">
          <h3 style="margin-bottom: 0.5rem;">Features:</h3>
          <ul style="list-style-position: inside; color: var(--text-light);">
            ${features}
          </ul>
        </div>
      </div>
    </div>
  `;
}

function addToCart(product) {
  const gauge = document.getElementById('gauge-select').value;
  const color = document.getElementById('color-select').value;
  const length = document.getElementById('length-select').value;
  const quantity = parseInt(document.getElementById('quantity-input').value);

  const cartItem = {
    id: `${product.id}-${color}-${length}`,
    productId: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    gauge: gauge,
    color: color,
    length: length,
    quantity: quantity
  };

  const cart = getCart();
  const existingItem = cart.find(item => item.id === cartItem.id);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push(cartItem);
  }

  saveCart(cart);
  updateCartCount();
  
  // Show feedback
  alert(`${product.name} added to cart!`);
  
  // Optionally redirect to cart
  // window.location.href = 'cart.html';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', loadProductDetails);