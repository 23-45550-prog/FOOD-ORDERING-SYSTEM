// Display cart items
function displayCart() {
    const cartItems = document.getElementById('cartItems');
    const cart = getCart();
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-empty-message">
                Your cart is empty.<br>
                <a href="menu.html" class="browse-menu-btn">Browse Menu</a>
            </div>
        `;
        updateCartSummary();
        return;
    }
    
    cartItems.innerHTML = cart.map(item => {
        const imgData = (window.utils.getImageFromStorage && window.utils.getImageFromStorage('menuItem', item.id)) || {};
        const imgSrc = imgData.data || `../../assets/images/menu/${item.image}`;
        return `
            <div class="cart-item">
                <img src="${imgSrc}" alt="${item.name}">
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <p class="price">${formatPHP(item.price)}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        <button class="btn-delete" onclick="removeItem(${item.id})">Remove</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    updateCartSummary();
}

// Update item quantity
function updateQuantity(itemId, change) {
    const cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        displayCart();
    }
}

// Remove item from cart
function removeItem(itemId) {
    const cart = getCart();
    const updatedCart = cart.filter(item => item.id !== itemId);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    updateCartCount();
    displayCart();
}

// Update cart summary
function updateCartSummary() {
    const cart = getCart();
    // Get latest menu data
    const menu = (window.getMenu && window.getMenu()) || (window.sampleMenu || []);
    const subtotal = cart.reduce((sum, item) => {
        const menuItem = menu.find(m => m.id === item.id);
        const price = menuItem ? Number(menuItem.price) : Number(item.price);
        return sum + (price * item.quantity);
    }, 0);
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;
    document.getElementById('subtotal').textContent = formatPHP(subtotal);
    document.getElementById('tax').textContent = formatPHP(tax);
    document.getElementById('total').textContent = formatPHP(total);
    const checkoutBtn = document.getElementById('checkoutBtn');
    checkoutBtn.disabled = cart.length === 0;
}

// Handle checkout
function checkout() {
    // Go to order summary page instead of payment modal
    const cart = getCart();
    if (cart.length === 0) return;
    window.location.href = 'order-summary.html';
}

// Payment modal logic
function showPaymentModal() {
    // Only allow payment modal if coming from order summary (cart.html?pay=1)
    if (!window.location.search.includes('pay=1')) {
        window.location.href = 'order-summary.html';
        return;
    }
    const modal = document.getElementById('paymentModal');
    if (!modal) return;
    modal.style.display = 'flex';
    renderPaymentFields('COD');

    // listeners
    modal.querySelectorAll('input[name="paymentMethod"]').forEach(r => {
        r.addEventListener('change', (e) => renderPaymentFields(e.target.value));
    });
    document.getElementById('closePaymentModal').addEventListener('click', hidePaymentModal);
    document.getElementById('cancelPaymentBtn').addEventListener('click', hidePaymentModal);
    document.getElementById('confirmPaymentBtn').addEventListener('click', confirmPayment);
}

function hidePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (!modal) return;
    modal.style.display = 'none';
}

function renderPaymentFields(method) {
    const fields = document.getElementById('paymentFields');
    if (!fields) return;
    fields.innerHTML = '';
    if (method === 'GCash') {
        fields.innerHTML = `
            <div class="payment-field">
                <label>GCash Number</label>
                <input type="text" id="gcashNumber" placeholder="09xxxxxxxxx" />
            </div>
            <div class="payment-field">
                <label>Reference (optional)</label>
                <input type="text" id="gcashRef" placeholder="GCash reference" />
            </div>
        `;
    } else if (method === 'Card') {
        fields.innerHTML = `
            <div class="payment-field">
                <label>Card Number</label>
                <input type="text" id="cardNumber" placeholder="4242 4242 4242 4242" />
            </div>
            <div class="payment-field">
                <label>Expiry (MM/YY)</label>
                <input type="text" id="cardExpiry" placeholder="MM/YY" />
            </div>
            <div class="payment-field">
                <label>CVC</label>
                <input type="text" id="cardCVC" placeholder="CVC" />
            </div>
        `;
    } else {
        // COD has no extra fields
        fields.innerHTML = `<p>You'll pay in cash when the driver arrives.</p>`;
    }
}

function validatePaymentInputs(method) {
    if (method === 'GCash') {
        const num = document.getElementById('gcashNumber').value.trim();
        return /^09\d{9}$/.test(num);
    } else if (method === 'Card') {
        const num = document.getElementById('cardNumber').value.replace(/\s+/g, '');
        const exp = document.getElementById('cardExpiry').value.trim();
        const cvc = document.getElementById('cardCVC').value.trim();
        if (!/^\d{13,19}$/.test(num)) return false;
        if (!/^\d{2}\/\d{2}$/.test(exp)) return false;
        if (!/^\d{3,4}$/.test(cvc)) return false;
        return true;
    }
    return true; // COD
}

function confirmPayment() {
    const method = (document.querySelector('input[name="paymentMethod"]:checked') || {}).value || 'COD';
    if (!validatePaymentInputs(method)) {
        alert('Please enter valid payment details for ' + method);
        return;
    }

    // Simple simulated processing
    let paid = false;
    let details = null;
    if (method === 'COD') {
        paid = false;
        details = { note: 'Pay on delivery' };
    } else if (method === 'GCash') {
        paid = true; // simulate success
        details = { number: document.getElementById('gcashNumber').value.trim(), ref: document.getElementById('gcashRef') ? document.getElementById('gcashRef').value.trim() : '' };
    } else if (method === 'Card') {
        paid = true; // simulate success
        details = { last4: (document.getElementById('cardNumber').value.replace(/\s+/g, '').slice(-4)) };
    }

    // Create order with payment info
    const order = createOrder({ method, paid, details });
    hidePaymentModal();
    if (order && order.id) {
        // update orders storage already done in createOrder
        window.location.href = `track-order.html?id=${order.id}`;
    } else {
        alert('Failed to create order.');
    }
}

// Initialize cart display
displayCart();
// If coming from order summary, open payment modal automatically
if (window.location.search.includes('pay=1')) {
    setTimeout(showPaymentModal, 200);
}