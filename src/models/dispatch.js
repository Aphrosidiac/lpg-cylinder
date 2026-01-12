const { transaction } = require('../../database/db');
const {
    salesOrderQueries,
    dispatchQueries,
    cylinderQueries,
    lorryQueries,
    auditLogQueries
} = require('../../database/queries');
const { getAvailableCylinders, bulkUpdateCylinderStatus } = require('./cylinder');

/**
 * Get all dispatch records
 */
function getAllDispatches() {
    return dispatchQueries.getAll();
}

/**
 * Get active dispatch records (not yet returned)
 */
function getActiveDispatches() {
    return dispatchQueries.getActive();
}

/**
 * Get dispatch by ID
 * @param {number} id 
 */
function getDispatchById(id) {
    return dispatchQueries.getById(id);
}

/**
 * Create a new dispatch
 * @param {Object} dispatchData 
 * @param {string} dispatchData.customerName
 * @param {number} dispatchData.lorryId
 * @param {number} dispatchData.driverId
 * @param {number} dispatchData.fullCylinders
 * @param {number} dispatchData.userId - User creating the dispatch
 */
function createDispatch(dispatchData) {
    try {
        const result = transaction(() => {
            // Validate lorry capacity
            const lorry = lorryQueries.getById(dispatchData.lorryId);
            if (!lorry) {
                throw new Error('Lorry not found');
            }

            if (dispatchData.fullCylinders > lorry.capacity) {
                throw new Error(`Lorry capacity exceeded. Maximum: ${lorry.capacity}`);
            }

            // Check available cylinders
            const availableCylinders = getAvailableCylinders(dispatchData.fullCylinders);
            if (availableCylinders.length < dispatchData.fullCylinders) {
                throw new Error(`Insufficient cylinders in store. Available: ${availableCylinders.length}, Required: ${dispatchData.fullCylinders}`);
            }

            // Generate order number
            const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

            // Create sales order
            const orderResult = salesOrderQueries.create(
                orderNumber,
                dispatchData.customerName,
                dispatchData.lorryId,
                dispatchData.driverId,
                dispatchData.fullCylinders,
                dispatchData.userId
            );

            const orderId = orderResult.lastInsertRowid;

            // Create dispatch record
            const dispatchResult = dispatchQueries.create(
                orderId,
                dispatchData.lorryId,
                dispatchData.driverId,
                dispatchData.fullCylinders,
                dispatchData.userId
            );

            const dispatchId = dispatchResult.lastInsertRowid;

            // Update cylinder statuses to ON_TRUCK
            const cylinderIds = availableCylinders.map(c => c.id);
            bulkUpdateCylinderStatus(cylinderIds, 'ON_TRUCK', dispatchData.lorryId);

            // Update order status
            salesOrderQueries.updateStatus(orderId, 'Dispatched');

            // Create audit log
            auditLogQueries.create(
                dispatchData.userId,
                'DISPATCH_CREATE',
                'DispatchRecord',
                dispatchId,
                `Dispatched ${dispatchData.fullCylinders} cylinders. Order: ${orderNumber}`,
                null
            );

            return {
                success: true,
                dispatchId: dispatchId,
                orderId: orderId,
                orderNumber: orderNumber,
                message: 'Dispatch created successfully'
            };
        });

        return result;

    } catch (error) {
        console.error('Dispatch creation error:', error);
        return {
            success: false,
            message: error.message || 'Failed to create dispatch'
        };
    }
}

module.exports = {
    getAllDispatches,
    getActiveDispatches,
    getDispatchById,
    createDispatch
};
