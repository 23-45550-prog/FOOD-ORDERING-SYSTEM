// Check if user is logged in and is admin
function checkAdminAuth() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'staff')) {
        window.location.href = '../../index.html';
    }
}

// Call auth check when page loads
checkAdminAuth();

// Handle logout (guarded in case element missing)
const logoutBtnEl = document.getElementById('logoutBtn');
if (logoutBtnEl) {
    logoutBtnEl.addEventListener('click', function(e) {
        e.preventDefault();
        sessionStorage.removeItem('currentUser');
        window.location.href = '../../index.html';
    });
}

// Update dashboard statistics
function updateDashboardStats() {
    // Get menu items count
    const menu = JSON.parse(localStorage.getItem('menu')) || [];
    document.getElementById('totalMenuItems').textContent = menu.length;

    // Get users count
    const users = JSON.parse(localStorage.getItem('users')) || [];
    document.getElementById('totalUsers').textContent = users.length;

    // Get orders count
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    document.getElementById('totalOrders').textContent = orders.length;

    // Update recent orders table
    const ordersTable = document.getElementById('ordersTable').querySelector('tbody');
    ordersTable.innerHTML = '';

    // Display last 5 orders
    orders.slice(-5).reverse().forEach(order => {
        const row = document.createElement('tr');
        // status dropdown
        const statusOptions = ['Pending', 'Cooking', 'Out for Delivery', 'Delivered'];
        const statusSelect = document.createElement('select');
        statusSelect.className = 'status-select';
        statusOptions.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s;
            opt.textContent = s;
            if (s === order.status) opt.selected = true;
            statusSelect.appendChild(opt);
        });

        statusSelect.addEventListener('change', function() {
            updateOrderStatus(order.id, this.value);
        });

        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.username}</td>
            <td>${order.items.length} items</td>
            <td>${formatPHP(order.total)}</td>
            <td></td>
        `;
        row.querySelector('td:last-child').appendChild(statusSelect);
        ordersTable.appendChild(row);
    });
}

// Update order status in localStorage and refresh UI
function updateOrderStatus(orderId, newStatus) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return;

    orders[idx].status = newStatus;
    localStorage.setItem('orders', JSON.stringify(orders));
    showAdminNotification(`Order #${orderId} status updated to ${newStatus}`);
    updateDashboardStats();
}

// Simple admin notification
function showAdminNotification(message) {
    const n = document.createElement('div');
    n.className = 'notification';
    n.textContent = message;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2000);
}

// Initialize dashboard
updateDashboardStats();

// Update stats every 30 seconds
setInterval(updateDashboardStats, 30000);

// Sync across tabs - refresh stats/orders when orders/users/menu change
window.addEventListener('storage', (e) => {
    if (!e.key) return;
    if (e.key === 'orders' || e.key === 'users' || e.key === 'menu') {
        updateDashboardStats();
    }
});