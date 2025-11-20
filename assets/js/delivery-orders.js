// Check delivery auth (reuse checkUserAuth but adapt)
function checkDeliveryAuth() {
  const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
  if (!currentUser || currentUser.role !== 'delivery') {
    window.location.href = '../../index.html';
  }
  return currentUser;
}

const deliveryUser = checkDeliveryAuth();

function loadAssignedOrders() {
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const assigned = orders.filter(o => o.deliveryPerson === deliveryUser.username).sort((a,b)=> b.id - a.id);
  const container = document.getElementById('assignedList');
  container.innerHTML = '';

  if (assigned.length === 0) {
    container.innerHTML = '<p>No orders assigned yet.</p>';
    return;
  }

  assigned.forEach(order => {
    const div = document.createElement('div');
    div.className = 'order-card';
    div.innerHTML = `
      <div class="order-header">
        <h3>Order #${order.id}</h3>
        <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
      </div>
      <div class="order-details">
        <p>${order.items.length} items</p>
        <p>${formatPHP(order.total)}</p>
        <p>Customer: ${order.username}</p>
      </div>
      <div class="order-actions">
        <button class="btn" onclick="updateDeliveryStatus(${order.id}, 'Out for Delivery')">Mark Out for Delivery</button>
        <button class="btn btn-primary" onclick="updateDeliveryStatus(${order.id}, 'Delivered')">Mark Delivered</button>
      </div>
    `;
    container.appendChild(div);
  });
}

function updateDeliveryStatus(orderId, status) {
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  orders[idx].status = status;
  // If delivery person marks delivered, don't set confirmed — only user confirms
  localStorage.setItem('orders', JSON.stringify(orders));
  showNotification(`Order #${orderId} marked ${status}`);
  loadAssignedOrders();
}

// Init
loadAssignedOrders();
setInterval(loadAssignedOrders, 15000);

// Logout handler shares same id as other pages
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', function(e){ e.preventDefault(); sessionStorage.removeItem('currentUser'); window.location.href='../../index.html'; });

// Sync across tabs
window.addEventListener('storage', (e) => {
  if (!e.key) return;
  if (e.key === 'orders' || e.key === 'users') {
    loadAssignedOrders();
  }
});