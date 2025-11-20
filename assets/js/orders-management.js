// Orders management for admin
function loadDeliveryPeople() {
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const deliverySelect = document.getElementById('assignDelivery');
  deliverySelect.innerHTML = '<option value="">-- Select Delivery Person --</option>';
  users.filter(u => u.role === 'delivery').forEach(u => {
    const opt = document.createElement('option');
    opt.value = u.username;
    opt.textContent = u.username;
    deliverySelect.appendChild(opt);
  });
}

function renderOrders(filter = 'all') {
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const tbody = document.getElementById('ordersTbody');
  tbody.innerHTML = '';

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  filtered.sort((a,b) => b.id - a.id).forEach(order => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="checkbox" class="orderCheckbox" data-id="${order.id}" /></td>
      <td>#${order.id}</td>
      <td>${order.username}</td>
      <td>${order.items.length}</td>
      <td>${formatPHP(order.total)}</td>
      <td>${order.status}</td>
      <td>${order.deliveryPerson || ''}</td>
      <td>${new Date(order.date).toLocaleString()}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Assign delivery person to selected orders
function assignDeliveryToSelected() {
  const deliveryPerson = document.getElementById('assignDelivery').value;
  if (!deliveryPerson) { alert('Select a delivery person'); return; }

  const selected = Array.from(document.querySelectorAll('.orderCheckbox:checked')).map(cb => Number(cb.dataset.id));
  if (selected.length === 0) { alert('Select orders to assign'); return; }

  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  selected.forEach(id => {
    const idx = orders.findIndex(o => o.id === id);
    if (idx !== -1) orders[idx].deliveryPerson = deliveryPerson;
  });
  localStorage.setItem('orders', JSON.stringify(orders));
  renderOrders(document.getElementById('filterStatus').value || 'all');
  showAdminNotification('Assigned delivery person to selected orders');
}

// Bulk update status
function bulkUpdateStatus() {
  const newStatus = document.getElementById('bulkStatus').value;
  if (!newStatus) { alert('Select a status for bulk update'); return; }

  const selected = Array.from(document.querySelectorAll('.orderCheckbox:checked')).map(cb => Number(cb.dataset.id));
  if (selected.length === 0) { alert('Select orders to update'); return; }

  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  selected.forEach(id => {
    const idx = orders.findIndex(o => o.id === id);
    if (idx !== -1) orders[idx].status = newStatus;
  });
  localStorage.setItem('orders', JSON.stringify(orders));
  renderOrders(document.getElementById('filterStatus').value || 'all');
  showAdminNotification('Bulk status update applied');
}

// Select all checkbox
function toggleSelectAll(checked) {
  document.querySelectorAll('.orderCheckbox').forEach(cb => cb.checked = checked);
}

// Setup
loadDeliveryPeople();
renderOrders();

// Event listeners
document.getElementById('filterStatus').addEventListener('change', function() { renderOrders(this.value); });
document.getElementById('assignBtn').addEventListener('click', assignDeliveryToSelected);
document.getElementById('bulkUpdateBtn').addEventListener('click', bulkUpdateStatus);
document.getElementById('selectAll').addEventListener('change', function() { toggleSelectAll(this.checked); });

// Refresh delivery list whenever users change
setInterval(loadDeliveryPeople, 15000);

// Sync across tabs/windows
window.addEventListener('storage', (e) => {
  if (!e.key) return;
  if (e.key === 'orders' || e.key === 'users') {
    loadDeliveryPeople();
    renderOrders(document.getElementById('filterStatus').value || 'all');
  }
});