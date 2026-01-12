const { userQueries, auditLogQueries } = require('../../database/queries');
const { comparePassword } = require('./password');

let currentUser = null;

/**
 * Authenticate user with username and password
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<Object|null>} User object if authenticated, null otherwise
 */
async function login(username, password) {
    try {
        // Find user by username
        const user = userQueries.findByUsername(username);

        if (!user) {
            return { success: false, message: 'Invalid username or password' };
        }

        // Check if user is active
        if (!user.is_active) {
            return { success: false, message: 'User account is inactive' };
        }

        // Compare password
        const passwordMatch = await comparePassword(password, user.password_hash);

        if (!passwordMatch) {
            return { success: false, message: 'Invalid username or password' };
        }

        // Remove password hash from user object
        delete user.password_hash;

        // Set current user
        currentUser = user;

        // Log successful login
        auditLogQueries.create(
            user.id,
            'LOGIN',
            'User',
            user.id,
            `User ${user.username} logged in successfully`,
            null
        );

        return {
            success: true,
            user: user,
            message: 'Login successful'
        };

    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Login failed. Please try again.' };
    }
}

/**
 * Logout current user
 */
function logout() {
    if (currentUser) {
        auditLogQueries.create(
            currentUser.id,
            'LOGOUT',
            'User',
            currentUser.id,
            `User ${currentUser.username} logged out`,
            null
        );
        currentUser = null;
    }
}

/**
 * Get current logged in user
 * @returns {Object|null} Current user or null
 */
function getCurrentUser() {
    return currentUser;
}

/**
 * Check if user has specific role
 * @param {string} role 
 * @returns {boolean}
 */
function hasRole(role) {
    if (!currentUser) return false;
    return currentUser.role === role;
}

/**
 * Check if user has any of the specified roles
 * @param {Array<string>} roles 
 * @returns {boolean}
 */
function hasAnyRole(roles) {
    if (!currentUser) return false;
    return roles.includes(currentUser.role);
}

/**
 * Require authentication
 * @returns {boolean}
 */
function requireAuth() {
    return currentUser !== null;
}

module.exports = {
    login,
    logout,
    getCurrentUser,
    hasRole,
    hasAnyRole,
    requireAuth
};
