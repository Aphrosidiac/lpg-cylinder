const { cylinderQueries } = require('../../database/queries');

/**
 * Get all cylinders
 */
function getAllCylinders() {
    return cylinderQueries.getAll();
}

/**
 * Get cylinders by status
 * @param {string} status - IN_STORE, ON_TRUCK, RETURNED_FULL, RETURNED_EMPTY
 */
function getCylindersByStatus(status) {
    return cylinderQueries.getByStatus(status);
}

/**
 * Get stock counts grouped by status
 */
function getStockCounts() {
    const counts = cylinderQueries.getStockCounts();

    // Initialize default counts
    const result = {
        total: 0,
        in_store: 0,
        in_store_full: 0,
        in_store_empty: 0,
        on_truck: 0,
        on_truck_full: 0,
        on_truck_empty: 0,
        returned_full: 0,
        returned_empty: 0
    };

    counts.forEach(row => {
        result.total += row.count;

        if (row.status === 'IN_STORE') {
            result.in_store = row.count;
            result.in_store_full = row.full_count;
            result.in_store_empty = row.empty_count;
        } else if (row.status === 'ON_TRUCK') {
            result.on_truck = row.count;
            result.on_truck_full = row.full_count;
            result.on_truck_empty = row.empty_count;
        } else if (row.status === 'RETURNED_FULL') {
            result.returned_full = row.count;
        } else if (row.status === 'RETURNED_EMPTY') {
            result.returned_empty = row.count;
        }
    });

    return result;
}

/**
 * Create a new cylinder
 * @param {string} serialNumber 
 * @param {boolean} isFull 
 */
function createCylinder(serialNumber, isFull = true) {
    return cylinderQueries.create(serialNumber, isFull ? 1 : 0);
}

/**
 * Update cylinder status
 * @param {number} cylinderId 
 * @param {string} status 
 * @param {number|null} lorryId 
 */
function updateCylinderStatus(cylinderId, status, lorryId = null) {
    return cylinderQueries.updateStatus(cylinderId, status, lorryId);
}

/**
 * Bulk update cylinder statuses
 * @param {Array<number>} cylinderIds 
 * @param {string} status 
 * @param {number|null} lorryId 
 */
function bulkUpdateCylinderStatus(cylinderIds, status, lorryId = null) {
    return cylinderQueries.bulkUpdateStatus(cylinderIds, status, lorryId);
}

/**
 * Get available cylinders for dispatch (IN_STORE and full)
 * @param {number} count - Number of cylinders needed
 */
function getAvailableCylinders(count) {
    const available = cylinderQueries.getByStatus('IN_STORE');
    const fullCylinders = available.filter(c => c.is_full === 1);
    return fullCylinders.slice(0, count);
}

module.exports = {
    getAllCylinders,
    getCylindersByStatus,
    getStockCounts,
    createCylinder,
    updateCylinderStatus,
    bulkUpdateCylinderStatus,
    getAvailableCylinders
};
