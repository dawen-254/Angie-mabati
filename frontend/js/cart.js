// ANGIE MABATI - Cart Page

function loadCart() {
  const container = document.getElementById('cart-container');
  if (!container) return;

  const cart = getCart();
  
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Add some products to get started!</p>
        <a href="products.html" class="btn-small">Browse Products</a>
      </div>
    `;
    return;
  }

  const itemsHtml = cart.map(item => createCartItemHTML(item)).join('');
  const total = calculateTotal(cart);

  container.innerHTML = `
    <div class="cart-items">
      ${itemsHtml}
    </div>
    
    <div class="cart-summary">
      <h3 style="margin-bottom: 1rem; color: var(--primary-blue);">Order Summary</h3>
      <div class="summary-row">
        <span>Subtotal:</span>
        <span>${formatPrice(total)}</span>
      </div>
      <div class="summary-row">
        <span>Delivery:</span>
        <span>Calculated later</span>
      </div>
      <div class="summary-row summary-total">
        <span>Total:</span>
        <span>${formatPrice(total)}</span>
      </div>
      <a href="checkout.html" class="checkout-btn">Proceed to Checkout</a>
    </div>
  `;

  // Add event listeners
  addCartEventListeners();
}

function createCartItemHTML(item) {
  return `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}">
      <div class="item-details">
        <h3>${item.name}</h3>
        <div class="item-options">
          Color: ${item.color} | Length: ${item.length} meters
        </div>
        <div style="color: var(--accent-orange); font-weight: bold;">
          ${formatPrice(item.price)}
        </div>
      </div>
      <div class="quantity-control">
        <button class="qty-btn" data-action="decrease">-</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" data-action="increase">+</button>
      </div>
      <div style="font-weight: bold;">
        ${formatPrice(item.price * item.quantity)}
      </div>
      <button class="remove-btn" data-action="remove">Remove</button>
    </div>
  `;
}

function addCartEventListeners() {
  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cartItem = e.target.closest('.cart-item');
      const id = cartItem.dataset.id;
      const action = e.target.dataset.action;
      
      updateQuantity(id, action);
    });
  });

  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cartItem = e.target.closest('.cart-item');
      const id = cartItem.dataset.id;
      
      removeFromCart(id);
    });
  });
}

function updateQuantity(id, action) {
  const cart = getCart();
  const item = cart.find(item => item.id === id);
  
  if (item) {
    if (action === 'increase') {
      item.quantity += 1;
    } else if (action === 'decrease' && item.quantity > 1) {
      item.quantity -= 1;
    }
    
    saveCart(cart);
    loadCart();
    updateCartCount();
  }
}

function removeFromCart(id) {
  if (confirm('Remove this item from cart?')) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    
    saveCart(cart);
    loadCart();
    updateCartCount();
  }
}

function calculateTotal(cart) {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', loadCart);