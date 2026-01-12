// Common utilities used across all pages

let currentUser = null;

/**
 * Check authentication on page load
 */
async function checkAuth() {
    try {
        currentUser = await window.api.auth.getCurrentUser();

        if (!currentUser) {
            // Redirect to login if not authenticated
            if (!window.location.pathname.endsWith('index.html')) {
                window.location.href = 'index.html';
            }
            return false;
        }

        return true;
    } catch (error) {
        console.error('Auth check error:', error);
        return false;
    }
}

/**
 * Update user info in sidebar
 */
function updateUserInfo() {
    const userInfoElement = document.getElementById('userInfo');
    if (userInfoElement && currentUser) {
        userInfoElement.textContent = `${currentUser.full_name} (${currentUser.role})`;
    }

    // Hide Users link if not Admin
    const usersLink = document.getElementById('usersLink');
    if (usersLink && currentUser && currentUser.role !== 'Admin') {
        usersLink.style.display = 'none';
    }
}

/**
 * Handle logout
 */
async function handleLogout() {
    try {
        await window.api.auth.logout();
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
}

/**
 * Setup logout button
 */
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

/**
 * Format date to readable string
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-MY') + ' ' + date.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Format date only
 */
function formatDateOnly(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-MY');
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;

    alertContainer.innerHTML = `
        <div class="alert alert-${type}">
            ${message}
        </div>
    `;

    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

/**
 * Get status badge HTML
 */
function getStatusBadge(status) {
    const statusMap = {
        'IN_STORE': 'badge-in-store',
        'ON_TRUCK': 'badge-on-truck',
        'RETURNED_FULL': 'badge-returned',
        'RETURNED_EMPTY': 'badge-returned',
        'Active': 'badge-active',
        'Pending': 'badge-pending',
        'Dispatched': 'badge-on-truck',
        'Returned': 'badge-returned',
        'Completed': 'badge-completed',
        'Unresolved': 'badge-unresolved',
        'Resolved': 'badge-resolved'
    };

    const badgeClass = statusMap[status] || 'badge';
    const displayText = status.replace(/_/g, ' ');

    return `<span class="badge ${badgeClass}">${displayText}</span>`;
}

/**
 * Initialize common page functions
 */
async function initCommonPage() {
    const isAuthenticated = await checkAuth();
    if (isAuthenticated) {
        updateUserInfo();
        setupLogout();
    }
}

// Run common initialization when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCommonPage);
} else {
    initCommonPage();
}
