// Display users
function displayUsers() {
    const usersTableBody = document.getElementById('usersTableBody');
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    usersTableBody.innerHTML = users.map(user => `
        <tr>
            <td>${user.username}</td>
            <td>${user.role}</td>
            <td>
                <button class="btn btn-edit" onclick="editUser('${user.username}')">Edit</button>
                ${user.username !== 'admin' ? 
                    `<button class="btn btn-delete" onclick="deleteUser('${user.username}')">Delete</button>` 
                    : ''}
            </td>
        </tr>
    `).join('');
}

// Open add user modal
function openAddUserModal() {
    document.getElementById('modalTitle').textContent = 'Add User';
    document.getElementById('userForm').reset();
    document.getElementById('editingUsername').value = '';
    document.getElementById('username').readOnly = false;
    document.getElementById('userModal').style.display = 'block';
}

// Open edit user modal
function editUser(username) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username);
    
    if (user) {
        document.getElementById('modalTitle').textContent = 'Edit User';
        document.getElementById('editingUsername').value = username;
        document.getElementById('username').value = username;
        document.getElementById('username').readOnly = true;
        document.getElementById('password').value = user.password;
        document.getElementById('role').value = user.role;
        document.getElementById('userModal').style.display = 'block';
    }
}

// Close user modal
function closeUserModal() {
    document.getElementById('userModal').style.display = 'none';
}

// Delete user
function deleteUser(username) {
    if (username === 'admin') {
        alert('Cannot delete admin user');
        return;
    }
    
    if (confirm('Are you sure you want to delete this user?')) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const updatedUsers = users.filter(u => u.username !== username);
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        displayUsers();
    }
}

// Handle form submission
document.getElementById('userForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const editingUsername = document.getElementById('editingUsername').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (editingUsername) {
        // Edit existing user
        const userIndex = users.findIndex(u => u.username === editingUsername);
        if (userIndex !== -1) {
            users[userIndex] = { username, password, role };
        }
    } else {
        // Add new user
        if (users.some(u => u.username === username)) {
            alert('Username already exists');
            return;
        }
        users.push({ username, password, role });
    }
    
    localStorage.setItem('users', JSON.stringify(users));
    closeUserModal();
    displayUsers();
});

// Initialize display
displayUsers();