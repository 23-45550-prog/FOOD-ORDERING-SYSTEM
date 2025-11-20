// Set up logo synchronization (guarded)
if (window.utils && typeof window.utils.setupLogoSync === 'function') {
    window.utils.setupLogoSync('.logo');
}

// Initial users data
const users = [
    {
        username: 'admin',
        password: 'admin123',
        role: 'admin'
    },
    {
        username: 'user',
        password: 'user123',
        role: 'user'
    },
    {
        username: 'staff',
        password: 'staff123',
        role: 'staff'
    }
];

// Store users in localStorage if not already present
if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Helper to get stored users and ensure valid structure
function getStoredUsers() {
    try {
        const raw = localStorage.getItem('users');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed)) {
            // recover default users if storage is corrupted
            localStorage.setItem('users', JSON.stringify(users));
            return users.slice();
        }
        // ensure default demo accounts exist (don't overwrite custom users)
        const existingUsernames = parsed.map(u => (u.username || '').trim());
        let changed = false;
        users.forEach(def => {
            if (!existingUsernames.includes((def.username || '').trim())) {
                parsed.push(Object.assign({}, def));
                changed = true;
            }
        });
        if (changed) {
            localStorage.setItem('users', JSON.stringify(parsed));
        }
        return parsed;
    } catch (err) {
        console.warn('Failed to parse users from localStorage, restoring defaults.', err);
        localStorage.setItem('users', JSON.stringify(users));
        return users.slice();
    }
}

const loginFormEl = document.getElementById('loginForm');
if (loginFormEl) {
    loginFormEl.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = (document.getElementById('username').value || '').trim();
        const password = (document.getElementById('password').value || '').trim();
        const errorDiv = document.getElementById('loginError');
    // Get users from localStorage (defensively)
    const storedUsers = getStoredUsers();
    const normalizedUsername = (username || '').trim();
    const normalizedPassword = (password || '').trim();
    const user = (Array.isArray(storedUsers) ? storedUsers : []).find(u => (u.username || '').trim() === normalizedUsername && (u.password || '').trim() === normalizedPassword);
        if (user) {
            // Store current user info in sessionStorage
            sessionStorage.setItem('currentUser', JSON.stringify({
                username: user.username,
                role: user.role
            }));
            // Show brief success message then redirect (gives user feedback)
            if (errorDiv) {
                errorDiv.style.color = '#2e7d32'; // green success
                errorDiv.textContent = 'Login successful — redirecting...';
            }

            // Redirect based on role after a short delay so user sees confirmation
            setTimeout(function() {
                if (user.role === 'admin') {
                    window.location.href = 'pages/admin/dashboard.html';
                } else if (user.role === 'delivery') {
                    window.location.href = 'pages/delivery/orders.html';
                } else if (user.role === 'staff') {
                    // Redirect staff to dedicated staff dashboard
                    window.location.href = 'pages/staff/dashboard.html';
                } else {
                    window.location.href = 'pages/user/dashboard.html';
                }
            }, 600);
        } else {
            // Provide helpful debug messages: whether username exists
            const userExists = (storedUsers || []).some(u => (u.username || '').trim() === normalizedUsername);
            if (errorDiv) {
                errorDiv.style.color = '#d32f2f';
                errorDiv.textContent = userExists ? 'Incorrect password for this username.' : 'User not found.';
            }
            console.warn('Login failed for', username);
            console.log('Stored users (usernames):', (storedUsers || []).map(u => u.username));
        }
    });
    // Clear error on input
    ['username','password'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', function() {
                var errorDiv = document.getElementById('loginError');
                if (errorDiv) {
                    errorDiv.textContent = '';
                    errorDiv.style.color = '';
                }
            });
        }
    });
} // end if loginFormEl

// Signup handling (if signup form exists)
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const su = document.getElementById('signupUsername').value.trim();
        const sp = document.getElementById('signupPassword').value;
        const sn = document.getElementById('signupName') ? document.getElementById('signupName').value.trim() : '';

        if (!su || !sp) { alert('Please provide username and password'); return; }

        const storedUsers = JSON.parse(localStorage.getItem('users')) || [];
        if (storedUsers.find(u => u.username === su)) { alert('Username already taken'); return; }

        // New users can only be customers (role: user)
        const newUser = { username: su, password: sp, role: 'user', name: sn };
        storedUsers.push(newUser);
        localStorage.setItem('users', JSON.stringify(storedUsers));

        // auto-login new user and redirect to menu (customer flow)
        sessionStorage.setItem('currentUser', JSON.stringify({ username: newUser.username, role: newUser.role }));
        window.location.href = 'pages/user/menu.html';
    });
}

// Signup modal open/close logic (if homepage has modal links)
const openSignup = document.getElementById('openSignup');
const signupModal = document.getElementById('signupModal');
const closeSignupModal = document.getElementById('closeSignupModal');
const cancelSignupBtn = document.getElementById('cancelSignupBtn');
if (openSignup && signupModal) {
    openSignup.addEventListener('click', function(e) {
        e.preventDefault();
        signupModal.style.display = 'flex';
    });
}
if (closeSignupModal) closeSignupModal.addEventListener('click', function(){ if (signupModal) signupModal.style.display='none'; });
if (cancelSignupBtn) cancelSignupBtn.addEventListener('click', function(){ if (signupModal) signupModal.style.display='none'; });

// Reset demo users helper (if button exists on page)
const resetUsersBtn = document.getElementById('resetUsersBtn');
if (resetUsersBtn) {
    resetUsersBtn.addEventListener('click', function(e){
        e.preventDefault();
        if (!confirm('Restore demo accounts? This will overwrite current users in localStorage.')) return;
        localStorage.setItem('users', JSON.stringify(users));
        alert('Demo accounts restored. Use admin/admin123, user/user123, staff/staff123, deliver1/deliver123');
        console.log('Demo users restored', users);
    });
}