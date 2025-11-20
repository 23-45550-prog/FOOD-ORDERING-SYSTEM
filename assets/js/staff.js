// Staff dashboard functionality
(function(){
    // Ensure ONLY staff can access (not even admin)
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    if (!currentUser || currentUser.role !== 'staff') {
        // If not staff, redirect to home
        window.location.href = '../../index.html';
        return;
    }

    const ordersContainer = document.getElementById('ordersContainer');

    function safeGet(id) {
        return document.getElementById(id) || null;
    }

    function getOrders(){
        try {
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            console.log('Retrieved orders from localStorage:', orders);
            return Array.isArray(orders) ? orders : [];
        } catch (err) {
            console.error('Error parsing orders from localStorage', err);
            return [];
        }
    }

    function renderOrders(){
        if (!ordersContainer) {
            console.warn('Orders container not found in DOM');
            return;
        }

        const orders = getOrders().slice().reverse(); // newest first
        console.log('Rendering orders count:', orders.length);

        if (!orders.length) {
            ordersContainer.innerHTML = '<div class="order-card" style="padding:1rem;">No orders yet</div>';
            return;
        }

        ordersContainer.innerHTML = orders.map(order => {
            const itemsCount = (order.items || []).length;
            const username = order.isDemo ? '[DEMO] ' + (order.username || order.customerName || 'Guest') : (order.username || order.customerName || 'Guest');
            const total = (window.utils && window.utils.formatPHP) ? window.utils.formatPHP(order.total) : (order.total || 0);
            const status = order.status || 'Pending';

            // Define possible status transitions
            const nextStatuses = {
                'Pending': ['Processing'],
                'Processing': ['Cooking'],
                'Cooking': ['Out for Delivery'],
                'Out for Delivery': ['Delivered'],
                'Delivered': []
            };

            const statusButtons = (nextStatuses[status] || [])
                .map(nextStatus => `
                    <button onclick="updateOrderStatus('${order.id}', '${nextStatus}')" class="btn btn-sm btn-primary">Mark as ${nextStatus}</button>
                `).join('');

            // full list for manual change
            const allStatuses = ['Pending','Preparing','Ready for Pickup','Out for Delivery','Completed','Cancelled'];
            const statusOptionsHtml = allStatuses.map(s => `<option value="${s}" ${s===status? 'selected' : ''}>${s}</option>`).join('');

            return `
                <div class="order-card ${order.isDemo ? 'demo-order' : ''}" data-id="${order.id}" style="padding:0.75rem;display:flex;gap:0.75rem;align-items:flex-start;">
                    <div style="flex:1">
                        <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap">
                            <div class="small badge">#${order.id}</div>
                            <strong>${username}</strong>
                            <div class="small" style="margin-left:auto">${order.date ? new Date(order.date).toLocaleString() : ''}</div>
                        </div>
                        <div style="margin-top:0.5rem">
                            <div class="status-section">
                                <span class="status-label">Current Status:</span>
                                <span class="status-value ${status.toLowerCase()}">${status}</span>
                            </div>
                            <div class="status-actions" style="margin-top:0.5rem">${statusButtons}</div>
                            <div class="small">${itemsCount} items — ${total}</div>
                            <div class="small">Payment: ${order.paymentMethod || 'N/A'}</div>
                                ${order.address ? `<div class="small">Address: ${order.address}</div>` : ''}
                                ${order.customerPhone ? `<div class="small">Phone: ${order.customerPhone}</div>` : ''}
                        </div>
                    </div>
                    <div class="order-actions">
                        <button class="btn btn-primary" onclick="confirmOrder('${order.id}')">Accept Order</button>
                        <div style="display:flex;flex-direction:column;gap:0.25rem">
                            <button class="btn btn-secondary" onclick="toggleStatusSelect('${order.id}')">Change Status</button>
                            <select id="statusSelect-${order.id}" onchange="(function(el, id){ const v = el.value; if(!v) return; updateOrderStatus(id, v); el.style.display='none'; })(this, '${order.id}')" style="display:none;padding:0.4rem;border-radius:4px;border:1px solid #ccc;background:#fff">
                                ${statusOptionsHtml}
                            </select>
                        </div>
                        <button class="btn" onclick="viewDetails('${order.id}')">Details</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Update order status
    window.updateOrderStatus = function(orderId, newStatus) {
        const orders = getOrders();
        const idx = orders.findIndex(o => String(o.id) === String(orderId));
        if (idx === -1) return (window.showToast ? window.showToast('Order not found', {type:'error'}) : alert('Order not found'));

        const order = orders[idx];
        const oldStatus = order.status;

        order.status = newStatus;
        order.lastUpdated = new Date().toISOString();
        order.statusUpdates = order.statusUpdates || {};
        order.statusUpdates[newStatus] = new Date().toISOString();

        if (newStatus === 'Out for Delivery') {
            const cu = JSON.parse(sessionStorage.getItem('currentUser') || 'null') || {};
            order.deliveryPerson = cu.name || cu.username || order.deliveryPerson;
            order.riderContact = order.riderContact || '09123456789';
        }

        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
        (window.showToast ? window.showToast(`Order #${orderId} status updated: ${newStatus}`) : alert(`Order #${orderId} status updated from ${oldStatus} to ${newStatus}`));
    }

    // Confirm order (assign COD details or assign to current staff)
    window.confirmOrder = function(orderId) {
        const orders = getOrders();
        const idx = orders.findIndex(o => String(o.id) === String(orderId));
        if (idx === -1) return (window.showToast ? window.showToast('Order not found', {type:'error'}) : alert('Order not found'));
        const order = orders[idx];


            // Set status to Preparing and assign to current staff
        order.status = 'Preparing';
        order.assignedTo = currentUser.username;
        order.lastUpdated = new Date().toISOString();
        orders[idx] = order;
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
        (window.showToast ? window.showToast('Order #' + orderId + ' set to Preparing and assigned to you.') : alert('Order #' + orderId + ' set to Preparing and assigned to you.'));
    };


    window.nextStatus = function(orderId){
        const orders = getOrders();
        const idx = orders.findIndex(o=>String(o.id)===String(orderId));
        if (idx===-1) return (window.showToast ? window.showToast('Order not found', {type:'error'}) : alert('Order not found'));
        const order = orders[idx];
        const stages = ['Pending','Preparing','Ready for Pickup','Out for Delivery','Completed'];
        const cur = order.status || 'Pending';
        let next = stages[0];
        const i = stages.indexOf(cur);
        if (i>=0 && i < stages.length-1) next = stages[i+1];
        order.status = next;
        order.lastUpdated = new Date().toISOString();
        orders[idx]=order;
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
    };

    window.viewDetails = function(orderId){
        const orders = getOrders();
        const order = orders.find(o=>String(o.id)===String(orderId));
        if (!order) return (window.showToast ? window.showToast('Order not found', {type:'error'}) : alert('Order not found'));
        const items = (order.items||[]).map(it=>`${it.name} x${it.quantity}`).join('\n');
        const msg = `Order #${order.id}\nCustomer: ${order.username || order.customerName}\nItems:\n${items}\nTotal: ${order.total}`;
        // show as toast (short) and log full details to console
        if (window.showToast) {
            window.showToast('Order details copied to console (see devtools)', {duration:3000});
            console.info(msg);
        } else {
            alert(msg);
        }
    };

    // Toggle visibility of the inline status select for an order
    window.toggleStatusSelect = function(orderId){
        const sel = document.getElementById('statusSelect-' + orderId);
        if (!sel) return;
        const isShown = sel.style.display && sel.style.display !== 'none';
        sel.style.display = isShown ? 'none' : 'block';
        if (!isShown) sel.focus();
    };

    // Logout
    const lb = safeGet('logoutBtn');
    if (lb) lb.addEventListener('click', function(e){ e.preventDefault(); sessionStorage.removeItem('currentUser'); window.location.href='../../index.html'; });

    // initial render & listen for storage changes
    renderOrders();
    window.addEventListener('storage', function(e){ if (e.key === 'orders') renderOrders(); });
})();
