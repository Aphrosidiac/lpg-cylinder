const { transaction } = require('../../database/db');
const {
    returnQueries,
    dispatchQueries,
    cylinderQueries,
    discrepancyQueries,
    salesOrderQueries,
    auditLogQueries
} = require('../../database/queries');

/**
 * Get all return records
 */
function getAllReturns() {
    return returnQueries.getAll();
}

/**
 * Get return by ID
 * @param {number} id 
 */
function getReturnById(id) {
    return returnQueries.getById(id);
}

/**
 * Create a new return record
 * @param {Object} returnData 
 * @param {number} returnData.dispatchId
 * @param {number} returnData.fullReturned
 * @param {number} returnData.emptyReturned
 * @param {string} returnData.notes
 * @param {number} returnData.userId
 */
function createReturn(returnData) {
    try {
        const result = transaction(() => {
            // Get dispatch record
            const dispatch = dispatchQueries.getById(returnData.dispatchId);
            if (!dispatch) {
                throw new Error('Dispatch record not found');
            }

            // Check if already returned
            const existingReturn = returnQueries.getByDispatchId(returnData.dispatchId);
            if (existingReturn) {
                throw new Error('This dispatch has already been returned');
            }

            // Calculate total returned and discrepancy
            const totalReturned = returnData.fullReturned + returnData.emptyReturned;
            const discrepancy = totalReturned - dispatch.full_cylinders;

            // Create return record
            const returnResult = returnQueries.create(
                returnData.dispatchId,
                returnData.fullReturned,
                returnData.emptyReturned,
                totalReturned,
                discrepancy,
                returnData.notes || '',
                returnData.userId
            );

            const returnId = returnResult.lastInsertRowid;

            // Update cylinder statuses
            // Get cylinders that were dispatched (ON_TRUCK with this lorry)
            const dispatchedCylinders = cylinderQueries.getByStatus('ON_TRUCK')
                .filter(c => c.current_lorry_id === dispatch.lorry_id);

            // Update full cylinders to RETURNED_FULL
            if (returnData.fullReturned > 0 && dispatchedCylinders.length > 0) {
                const fullCylinderIds = dispatchedCylinders.slice(0, returnData.fullReturned).map(c => c.id);
                fullCylinderIds.forEach(id => {
                    cylinderQueries.updateStatus(id, 'IN_STORE', null);
                });
            }

            // Update empty cylinders to RETURNED_EMPTY
            if (returnData.emptyReturned > 0 && dispatchedCylinders.length > returnData.fullReturned) {
                const emptyCylinderIds = dispatchedCylinders
                    .slice(returnData.fullReturned, returnData.fullReturned + returnData.emptyReturned)
                    .map(c => c.id);
                emptyCylinderIds.forEach(id => {
                    cylinderQueries.updateStatus(id, 'IN_STORE', null);
                    // Mark as empty
                    cylinderQueries.execute('UPDATE Cylinders SET is_full = 0 WHERE id = ?', [id]);
                });
            }

            // Update dispatch status
            if (discrepancy === 0) {
                dispatchQueries.updateStatus(returnData.dispatchId, 'Returned');
            } else {
                dispatchQueries.updateStatus(returnData.dispatchId, 'Partial');
            }

            // Update sales order status
            salesOrderQueries.updateStatus(dispatch.order_id, 'Returned');

            // Create discrepancy record if mismatch exists
            if (discrepancy !== 0) {
                const discrepancyType = discrepancy < 0 ? 'Missing' : 'Excess';
                const missingCount = Math.abs(discrepancy);

                discrepancyQueries.create(
                    returnData.dispatchId,
                    returnId,
                    dispatch.full_cylinders,
                    totalReturned,
                    missingCount,
                    discrepancyType,
                    `Discrepancy detected: Expected ${dispatch.full_cylinders}, Returned ${totalReturned}`
                );
            }

            // Create audit log
            auditLogQueries.create(
                returnData.userId,
                'RETURN_CREATE',
                'ReturnRecord',
                returnId,
                `Return recorded: ${returnData.fullReturned} full, ${returnData.emptyReturned} empty. Discrepancy: ${discrepancy}`,
                null
            );

            return {
                success: true,
                returnId: returnId,
                discrepancy: discrepancy,
                message: discrepancy === 0
                    ? 'Return recorded successfully'
                    : `Return recorded with ${Math.abs(discrepancy)} cylinder(s) ${discrepancy < 0 ? 'missing' : 'excess'}`
            };
        });

        return result;

    } catch (error) {
        console.error('Return creation error:', error);
        return {
            success: false,
            message: error.message || 'Failed to create return record'
        };
    }
}

module.exports = {
    getAllReturns,
    getReturnById,
    createReturn
};
