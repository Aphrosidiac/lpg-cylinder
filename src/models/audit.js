const { auditLogQueries } = require('../../database/queries');

/**
 * Get all audit logs
 * @param {number} limit - Number of logs to retrieve
 */
function getAllLogs(limit = 100) {
    return auditLogQueries.getAll(limit);
}

/**
 * Get logs by user
 * @param {number} userId 
 * @param {number} limit 
 */
function getLogsByUser(userId, limit = 50) {
    return auditLogQueries.getByUser(userId, limit);
}

/**
 * Get logs by action type
 * @param {string} action 
 * @param {number} limit 
 */
function getLogsByAction(action, limit = 50) {
    return auditLogQueries.getByAction(action, limit);
}

/**
 * Create an audit log entry
 * @param {number} userId 
 * @param {string} action 
 * @param {string} entityType 
 * @param {number} entityId 
 * @param {string} details 
 */
function createLog(userId, action, entityType, entityId, details) {
    return auditLogQueries.create(userId, action, entityType, entityId, details, null);
}

module.exports = {
    getAllLogs,
    getLogsByUser,
    getLogsByAction,
    createLog
};
