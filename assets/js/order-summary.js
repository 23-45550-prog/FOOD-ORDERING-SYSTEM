// Order Summary Page Logic
(function() {
    // Get cart from localStorage
    function getCart() {
        return JSON.parse(localStorage.getItem('cart')) || [];
    }

    // Calculate order totals
    function calculateOrderTotals(cart) {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.12; // 12% tax
        const deliveryFee = 49; // Standard delivery fee
        const total = subtotal + tax + deliveryFee;
        return { subtotal, tax, deliveryFee, total };
    }

    // Get menu for price/desc
    const menu = (window.getMenu && window.getMenu()) || (window.sampleMenu || []);
    const cart = getCart();
    const container = document.getElementById('orderSummaryContainer');
    const orderTotals = calculateOrderTotals(cart); // Calculate totals once
    if (!cart.length) {
        container.innerHTML = '<div class="cart-empty-message">Your cart is empty.<br><a href="menu.html" class="browse-menu-btn">Browse Menu</a></div>';
        document.getElementById('proceedToPaymentBtn').disabled = true;
    } else {
        let subtotal = 0;
        container.innerHTML = '<div class="order-items-list">' + cart.map(item => {
            const menuItem = menu.find(m => m.id === item.id) || item;
            const price = menuItem ? Number(menuItem.price) : Number(item.price);
            subtotal += price * item.quantity;
            const imgData = (window.utils.getImageFromStorage && window.utils.getImageFromStorage('menuItem', item.id)) || {};
            const imgSrc = imgData.data || `../../assets/images/menu/${item.image}`;
            return `<div class="order-item">
                <img src="${imgSrc}" alt="${item.name}">
                <div class="order-item-details">
                    <h4>${item.name}</h4>
                    <p>Quantity: ${item.quantity}</p>
                    <p>Price: ${window.utils.formatPHP(price * item.quantity)}</p>
                </div>
            </div>`;
        }).join('') + '</div>';
        // Use central calculateOrderTotals to ensure consistency (12% tax)
        const totals = calculateOrderTotals(cart);
        container.innerHTML += `<div class="cart-summary" style="margin-top:2rem;">
            <h3>Order Summary</h3>
            <div class="summary-item"><span>Subtotal:</span><span>${window.utils.formatPHP(totals.subtotal)}</span></div>
            <div class="summary-item"><span>Tax (12%):</span><span>${window.utils.formatPHP(totals.tax)}</span></div>
            <div class="summary-item"><span>Delivery Fee:</span><span>${window.utils.formatPHP(totals.deliveryFee)}</span></div>
            <div class="summary-item total"><span>Total:</span><span>${window.utils.formatPHP(totals.total)}</span></div>
        </div>`;
    }
    // Button handlers
    document.getElementById('backToCartBtn').onclick = function() {
        window.location.href = 'cart.html';
    };
    document.getElementById('proceedToPaymentBtn').onclick = function() {
        document.getElementById('paymentModal').style.display = 'block';
    };

    // Payment handling
    let selectedPaymentMethod = null;
    let isProcessingPayment = false; // prevent duplicate submissions
    const paymentModal = document.getElementById('paymentModal');
    const methodSelection = document.getElementById('paymentMethodSelection');
    const codForm = document.getElementById('codForm');
    const cardForm = document.getElementById('cardForm');

    // Demo data for quick testing
    const demoOrder = {
        items: [
            { id: 1, name: "Chickenjoy", price: 159, quantity: 2, image: "chickenjoy.jpg" },
            { id: 2, name: "Jolly Spaghetti", price: 95, quantity: 1, image: "spaghetti.jpg" },
            { id: 3, name: "Peach Mango Pie", price: 49, quantity: 2, image: "pie.jpg" }
        ],
        delivery: {
            name: 'Maria Santos',
            phone: '09175556789',
            address: 'Block 5 Lot 12, Sampaguita Street\nGreen Valley Subdivision\nMakati City, 1200',
            notes: 'Blue gate, house with white fence\nPlease call upon arrival'
        }
    };

    // Setup demo order button
    const createDemoOrderBtn = document.createElement('button');
    createDemoOrderBtn.className = 'btn btn-primary';
    createDemoOrderBtn.style.marginBottom = '1rem';
    createDemoOrderBtn.style.width = '100%';
    createDemoOrderBtn.innerHTML = '<span style="margin-right:0.5rem">🛍️</span> Create Demo Order';
    createDemoOrderBtn.onclick = function() {
        // Save demo items to cart
        localStorage.setItem('cart', JSON.stringify(demoOrder.items));
        // Reload page to show demo items
        location.reload();
    };

    // Add create demo order button if cart is empty
    if (!cart.length) {
        container.insertBefore(createDemoOrderBtn, container.firstChild);
    }

    // Setup COD demo data button
    document.getElementById('useCodDemoData').addEventListener('click', function() {
        // Fill in demo delivery data
        const delivery = demoOrder.delivery;
        document.getElementById('codName').value = delivery.name;
        document.getElementById('codPhone').value = delivery.phone;
        document.getElementById('codAddress').value = delivery.address;
        document.getElementById('codNotes').value = delivery.notes;
    });

    function hideAllPaymentForms() {
        if (codForm) codForm.style.display = 'none';
        if (cardForm) cardForm.style.display = 'none';
        methodSelection.style.display = 'block';
    }

    // Handle COD form submission
    codForm.onsubmit = function(e) {
        e.preventDefault();
        
        // Get delivery details from form
        const deliveryDetails = {
            name: document.getElementById('codName').value,
            phone: document.getElementById('codPhone').value,
            address: document.getElementById('codAddress').value,
            notes: document.getElementById('codNotes').value,
            orderTime: new Date().toLocaleString()
        };

        // Create order ID
        const orderId = Date.now();
        
        // Calculate order total with details
        const orderTotals = calculateOrderTotals(cart);
        const { subtotal, tax, deliveryFee, total: orderTotal } = orderTotals;

        // Create order in localStorage
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
        const username = currentUser ? currentUser.username : 'demo';

        // Prepare status updates object
        const statusUpdates = {
            'Pending': new Date().toISOString()
        };
        const orderData = {
            id: orderId,
            items: cart,
            subtotal: subtotal,
            tax: tax,
            deliveryFee: deliveryFee,
                total: orderTotal,
                isDemo: !currentUser, // Mark as demo if no user is logged in
            status: 'Pending',
            paymentMethod: 'COD',
            paid: false,
            date: new Date().toISOString(),
            delivery: deliveryDetails,
            isDemo: true, // Mark as             username: username,
            statusUpdates: statusUpdates,
            trackingEnabled: true,
            lastUpdated: new Date().toISOString()
        };
        
        // Save the order and ensure it's properly stored
        orders.push(orderData);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Force a storage event for cross-page sync
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'orders',
            newValue: JSON.stringify(orders),
            url: window.location.href
        }));
        
        // Save last order id for quick access
        sessionStorage.setItem('lastOrderId', String(orderId));
        sessionStorage.setItem('currentOrder', JSON.stringify(orderData));
        
        // Clear cart
        localStorage.setItem('cart', JSON.stringify([]));

        // Show success message
        const modalContent = document.querySelector('.payment-modal-content');
        modalContent.innerHTML = `
            <div class="success-screen">
                <div class="checkmark-circle">
                    <div class="checkmark">✓</div>
                </div>
                
                <div class="demo-label">DEMO ORDER</div>
                
                <h3>Order Placed Successfully!</h3>
                
                <div class="order-details">
                    <div class="detail-section">
                        <h5>Order Information</h5>
                        <p>Order #${orderId}</p>
                        <p>Placed on ${new Date().toLocaleString()}</p>
                        <p class="tracking-note">Your order will be automatically tracked!</p>
                    </div>

                    <div class="detail-section">
                        <h5>Delivery Details</h5>
                        <p><strong>${deliveryDetails.name}</strong></p>
                        <p>${deliveryDetails.address}</p>
                        <p>📱 ${deliveryDetails.phone}</p>
                        ${deliveryDetails.notes ? `<p class="notes">${deliveryDetails.notes}</p>` : ''}
                    </div>

                    <div class="detail-section">
                        <h5>Payment Details</h5>
                        <div class="price-row">
                            <span>Subtotal:</span>
                            <span>${window.utils.formatPHP(subtotal)}</span>
                        </div>
                        <div class="price-row">
                            <span>Tax (12%):</span>
                            <span>${window.utils.formatPHP(tax)}</span>
                        </div>
                        <div class="price-row">
                            <span>Delivery Fee:</span>
                            <span>${window.utils.formatPHP(deliveryFee)}</span>
                        </div>
                        <div class="price-row total">
                            <span>Total:</span>
                            <span>${window.utils.formatPHP(orderTotal)}</span>
                        </div>
                    </div>

                    <div class="estimated-time">
                        <p>Estimated Delivery Time</p>
                        <div class="time">${deliveryDetails.estimatedDelivery}</div>
                    </div>
                </div>

                    <div class="action-buttons">
                        <button onclick="redirectToTracking(${orderId})" class="btn btn-primary">
                            Track Order
                        </button>
                        <button onclick="window.location.href='menu.html'" class="btn btn-secondary">
                            Back to Menu
                        </button>
                    </div>
                </div>
            `;

            // Automatically redirect to tracking after 2 seconds
            setTimeout(() => {
                redirectToTracking(orderId);
            }, 2000);
        };

        // Helper function for tracking redirection
        function redirectToTracking(orderId) {
            // Double check order exists in localStorage
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            const order = orders.find(o => String(o.id) === String(orderId));
            
            if (!order) {
                // If not in localStorage yet, get from sessionStorage
                const currentOrder = sessionStorage.getItem('currentOrder');
                if (currentOrder) {
                    const parsedOrder = JSON.parse(currentOrder);
                    if (String(parsedOrder.id) === String(orderId)) {
                        // Add to localStorage
                        orders.push(parsedOrder);
                        localStorage.setItem('orders', JSON.stringify(orders));
                    }
                }
            }
            
            // Force a storage event for cross-page sync
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'orders',
                newValue: localStorage.getItem('orders'),
                url: window.location.href
            }));
            
            // Redirect with a small delay to ensure storage is updated
            setTimeout(() => {
                window.location.href = `track-order.html?id=${orderId}`;
            }, 100);
        }    window.selectPaymentMethod = function(method) {
        selectedPaymentMethod = method;
        methodSelection.style.display = 'none';

        // Hide all forms first
        document.querySelectorAll('#paymentForms form').forEach(form => {
            form.style.display = 'none';
        });

        // Show the appropriate form
        if (method === 'cash') {
            codForm.style.display = 'block';
        } else if (method === 'card') {
            cardForm.style.display = 'block';
        } else if (method === 'gcash') {
            document.getElementById('gcashForm').style.display = 'block';
        }
    };

    window.closePaymentModal = function() {
        paymentModal.style.display = 'none';
        hideAllPaymentForms();
        selectedPaymentMethod = null;
    };

    // Go back to payment method selection
    window.goBackToPaymentMethods = function() {
        hideAllPaymentForms();
        methodSelection.style.display = 'block';
        // Ensure payment modal is visible (in case called while modal open)
        if (paymentModal) paymentModal.style.display = 'block';
    };

    // Demo payment data
    window.useTestPayment = function() {
        if (!selectedPaymentMethod) {
            selectPaymentMethod('card');
        }
        
        const testData = {
            card: {
                number: '4532 1234 5678 9012',
                expiry: '12/25',
                cvv: '123'
            },
            gcash: {
                number: '09123456789'
            }
        };

        if (selectedPaymentMethod === 'card') {
            document.getElementById('cardNumber').value = testData.card.number;
            document.getElementById('cardExpiry').value = testData.card.expiry;
            document.getElementById('cardCvv').value = testData.card.cvv;
        } else if (selectedPaymentMethod === 'gcash') {
            document.getElementById('gcashNumber').value = testData.gcash.number;
        }
    };

    // Helper to save payment-created orders (exposed for tests)
    window._saveOrderFromPayment = function(paymentData, selectedMethod){
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
        paymentData.username = currentUser ? currentUser.username : 'demo';
        paymentData.isDemo = true;
        paymentData.status = 'Pending';
        paymentData.paid = (selectedMethod !== 'cash' && selectedMethod !== 'cod' && selectedMethod !== null) ? true : false;
        paymentData.paymentMethod = selectedMethod === 'card' ? 'Credit/Debit Card' : (selectedMethod === 'gcash' ? 'GCash' : 'COD');
        orders.push(paymentData);
        localStorage.setItem('orders', JSON.stringify(orders));
        sessionStorage.setItem('lastOrderId', String(paymentData.id));
        // clear cart
        localStorage.setItem('cart', JSON.stringify([]));
        // dispatch storage event
        window.dispatchEvent(new StorageEvent('storage', { key: 'orders', newValue: localStorage.getItem('orders'), url: window.location.href }));
        return paymentData.id;
    };

    // Handle payment form submission (card and gcash)
    function processPaymentSubmission(e) {
        e.preventDefault();

        if (isProcessingPayment) {
            return (window.showToast ? window.showToast('Payment is already processing...', {duration:2000}) : alert('Payment is already processing...'));
        }
        isProcessingPayment = true;

        // disable all submit buttons in payment forms to avoid double submits
        document.querySelectorAll('#paymentForms button[type="submit"]').forEach(b=>{ b.disabled = true; b.classList && b.classList.add('disabled'); });

        // Calculate order totals
        const orderTotals = calculateOrderTotals(cart);
        const { subtotal, tax, deliveryFee, total: orderTotal } = orderTotals;
        
        // Create order ID and get current timestamp
        const orderId = Date.now();
        const orderTime = new Date().toLocaleString();
        
        const paymentData = {
            id: orderId, // Use consistent id property
            items: cart,
            subtotal: subtotal,
            tax: tax,
            deliveryFee: deliveryFee,
            total: orderTotal,
            date: new Date().toISOString(),
                isDemo: !currentUser, // Mark as demo if no user is logged in
            status: 'Pending',
            estimatedDelivery: estimatedDelivery,
            delivery: {
                name: 'Demo Payment User',
                phone: '09123456789',
                address: 'Demo Address, Payment City',
                notes: 'Demo payment order - automated delivery details',
                orderTime: orderTime,
                estimatedDelivery: estimatedDelivery
            }
        };

        if(selectedPaymentMethod === 'card') {
            paymentData.cardNumber = document.getElementById('cardNumber').value;
            paymentData.cardExpiry = document.getElementById('cardExpiry').value;
            paymentData.cardCvv = document.getElementById('cardCvv').value;
            paymentData.paymentMethod = 'Credit/Debit Card';
        } else if(selectedPaymentMethod === 'gcash') {
            paymentData.gcashNumber = document.getElementById('gcashNumber').value;
            paymentData.paymentMethod = 'GCash';
        }

        // Hide visible non-COD forms and payment options
        if (cardForm) cardForm.style.display = 'none';
        const gcashFormEl = document.getElementById('gcashForm');
        if (gcashFormEl) gcashFormEl.style.display = 'none';
        const paymentOptions = document.querySelector('.payment-options');
        if (paymentOptions) paymentOptions.style.display = 'none';
        
        const processingUI = document.createElement('div');
        processingUI.className = 'payment-processing';
        processingUI.innerHTML = `
            <div class="processing-spinner"></div>
            <h3>Processing Payment...</h3>
            <p>Please do not close this window</p>
            <div class="processing-steps">
                <div class="step">✓ Verifying payment details</div>
                <div class="step">Processing transaction</div>
                <div class="step">Finalizing order</div>
            </div>
        `;
        
        document.querySelector('.payment-modal-content').appendChild(processingUI);
        
        // Simulate payment processing steps
        const steps = processingUI.querySelectorAll('.step');
        
        setTimeout(() => {
            steps[0].classList.add('completed');
            setTimeout(() => {
                steps[1].classList.add('completed');
                setTimeout(() => {
                    steps[2].classList.add('completed');
                    
                    // Show success UI
                    processingUI.innerHTML = `
                        <div class="success-screen">
                            <div class="checkmark-circle">
                                <div class="checkmark">✓</div>
                            </div>
                            
                            <div class="demo-label">DEMO ORDER</div>
                            
                            <h3>Order Placed Successfully!</h3>
                            
                            <div class="order-details">
                                <div class="detail-section">
                                    <h5>Order Information</h5>
                                    <p>Order #${paymentData.id}</p>
                                    <p>Placed on ${new Date().toLocaleString()}</p>
                                </div>

                                <div class="detail-section">
                                    <h5>Delivery Details</h5>
                                    <p><strong>${paymentData.delivery.name}</strong></p>
                                    <p>${paymentData.delivery.address}</p>
                                    <p>📱 ${paymentData.delivery.phone}</p>
                                    <p class="notes">${paymentData.delivery.notes}</p>
                                </div>

                                <div class="detail-section">
                                    <h5>Payment Details</h5>
                                    <div class="price-row">
                                        <span>Subtotal:</span>
                                        <span>${window.utils.formatPHP(paymentData.subtotal)}</span>
                                    </div>
                                    <div class="price-row">
                                        <span>Tax (12%):</span>
                                        <span>${window.utils.formatPHP(paymentData.tax)}</span>
                                    </div>
                                    <div class="price-row">
                                        <span>Delivery Fee:</span>
                                        <span>${window.utils.formatPHP(paymentData.deliveryFee)}</span>
                                    </div>
                                    <div class="price-row total">
                                        <span>Total:</span>
                                        <span>${window.utils.formatPHP(paymentData.total)}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="action-buttons">
                                <button onclick="window.location.href='track-order.html?id=${paymentData.id}'" class="btn btn-primary">
                                    Track Order
                                </button>
                                <button onclick="window.location.href='menu.html'" class="btn btn-secondary">
                                    Back to Menu
                                </button>
                            </div>
                        </div>
                    `;
                    
                    // Save order data (use helper so tests can call it)
                    try {
                        if (window._saveOrderFromPayment) {
                            window._saveOrderFromPayment(paymentData, selectedPaymentMethod);
                        } else {
                            // fallback: inline save
                            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
                            const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
                            paymentData.username = currentUser ? currentUser.username : 'demo';
                            paymentData.isDemo = true;
                            paymentData.status = 'Pending';
                            paymentData.paid = selectedPaymentMethod !== 'COD';
                            paymentData.paymentMethod = selectedPaymentMethod === 'card' ? 'Credit/Debit Card' : 
                                                      selectedPaymentMethod === 'gcash' ? 'GCash' : 'COD';
                            orders.push(paymentData);
                            localStorage.setItem('orders', JSON.stringify(orders));
                            sessionStorage.setItem('lastOrderId', String(paymentData.id));
                            localStorage.setItem('cart', JSON.stringify([]));
                        }
                    } catch (err) {
                        console.error('Failed to save order', err);
                    }

                    // Ensure order is saved before redirecting
                    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
                    const orderExists = savedOrders.some(order => order.id === paymentData.id);
                    
                    if (!orderExists) {
                        console.error('Order was not properly saved');
                        return;
                    }

                    // Give user time to see the success message before redirecting
                    setTimeout(() => {
                        window.location.href = `track-order.html?id=${paymentData.id}`;
                    }, 3000); // Increased delay to 3 seconds for better UX
                    // Reset processing flag (in case redirect is blocked)
                    isProcessingPayment = false;
                    document.querySelectorAll('#paymentForms button[type="submit"]').forEach(b=>{ b.disabled = false; b.classList && b.classList.remove('disabled'); });
                    
                }, 1000);
            }, 1000);
        }, 1000);
    };
    
    // Attach submit handlers so card and gcash forms use the same simulated flow
    try {
        if (cardForm) cardForm.addEventListener('submit', processPaymentSubmission);
    } catch (err) {
        console.warn('Could not attach card form submit handler', err);
    }
    try {
        const gcashFormEl = document.getElementById('gcashForm');
        if (gcashFormEl) gcashFormEl.addEventListener('submit', processPaymentSubmission);
    } catch (err) {
        console.warn('Could not attach gcash form submit handler', err);
    }

    window.completePayment = function(orderId) {
        window.location.href = 'track-order.html?order=' + orderId;
    };
})();

// Add input formatting
try {
    const cardNumEl = document.getElementById('cardNumber');
    if (cardNumEl) cardNumEl.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        let formattedValue = value.replace(/(\d{4})/g, '$1 ').trim();
        e.target.value = formattedValue;
    });

    const cardExpEl = document.getElementById('cardExpiry');
    if (cardExpEl) cardExpEl.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if(value.length >= 2) {
            value = value.substring(0,2) + '/' + value.substring(2);
        }
        e.target.value = value;
    });
} catch (err) {
    // running in test env without DOM inputs
}
