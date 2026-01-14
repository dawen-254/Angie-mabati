// ANGIE MABATI - Checkout Page

function loadOrderSummary() {
  const container = document.getElementById('order-summary');
  if (!container) return;

  const cart = getCart();
  
  if (cart.length === 0) {
    window.location.href = 'cart.html';
    return;
  }

  const itemsHtml = cart.map(item => `
    <div class="order-item">
      <span>${item.name} (${item.color}, ${item.length}m) x ${item.quantity}</span>
      <span>${formatPrice(item.price * item.quantity)}</span>
    </div>
  `).join('');
  
  const total = calculateTotal(cart);

  container.innerHTML = `
    <h3 style="margin-bottom: 1rem; color: var(--primary-blue);">Your Order</h3>
    ${itemsHtml}
    <div class="order-total">
      <span>Total:</span>
      <span>${formatPrice(total)}</span>
    </div>
  `;
}

function calculateTotal(cart) {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Handle form submission
document.addEventListener('DOMContentLoaded', () => {
  loadOrderSummary();
  
  const form = document.getElementById('checkout-form');
  const confirmation = document.getElementById('confirmation');
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const cart = getCart();
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const formData = {
      customerName: document.getElementById('customerName').value,
      phoneNumber: document.getElementById('phoneNumber').value,
      location: document.getElementById('location').value,
      email: document.getElementById('email').value,
      notes: document.getElementById('notes').value,
      items: cart,
      total: calculateTotal(cart)
    };

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        // Show confirmation
        document.getElementById('order-id').textContent = result.orderId;
        form.style.display = 'none';
        confirmation.style.display = 'block';
        
        // Clear cart
        localStorage.removeItem(CART_KEY);
        updateCartCount();
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (error) {
      console.error('Order error:', error);
      alert('Error placing order. Please check your connection.');
    }
  });
});