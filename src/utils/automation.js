const { createStockSnapshot } = require('../models/stock');
const { dispatchQueries, discrepancyQueries } = require('../../database/queries');

/**
 * Run daily automated tasks
 */
function runDailyTasks() {
    console.log('Running daily automation tasks...');

    // Create daily stock snapshot
    const snapshotResult = createStockSnapshot();
    console.log('Stock snapshot:', snapshotResult.message);

    // Detect overdue cylinders (more than 7 days on truck)
    const overdueResult = detectOverdueCylinders(7);
    console.log('Overdue detection:', overdueResult.message);

    return {
        snapshot: snapshotResult,
        overdue: overdueResult
    };
}

/**
 * Detect cylinders that are overdue (on truck for more than specified days)
 * @param {number} days - Number of days threshold
 */
function detectOverdueCylinders(days = 7) {
    try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        const cutoffDateStr = cutoffDate.toISOString();

        // Get active dispatches older than cutoff date
        const activeDispatches = dispatchQueries.getActive();
        const overdueDispatches = activeDispatches.filter(dispatch => {
            const dispatchDate = new Date(dispatch.dispatch_date);
            return dispatchDate < cutoffDate;
        });

        console.log(`Found ${overdueDispatches.length} overdue dispatches`);

        // Create discrepancy records for overdue dispatches
        let createdCount = 0;
        overdueDispatches.forEach(dispatch => {
            // Check if discrepancy record already exists
            const existing = discrepancyQueries.getAll()
                .find(d => d.dispatch_id === dispatch.id && d.discrepancy_type === 'Overdue');

            if (!existing) {
                discrepancyQueries.create(
                    dispatch.id,
                    null,
                    dispatch.full_cylinders,
                    0,
                    dispatch.full_cylinders,
                    'Overdue',
                    `Cylinders not returned after ${days} days`
                );
                createdCount++;
            }
        });

        return {
            success: true,
            message: `Detected ${overdueDispatches.length} overdue dispatches, created ${createdCount} new discrepancy records`,
            count: overdueDispatches.length
        };

    } catch (error) {
        console.error('Overdue detection error:', error);
        return {
            success: false,
            message: error.message,
            count: 0
        };
    }
}

/**
 * Schedule daily tasks (called on app startup)
 */
function scheduleDailyTasks() {
    // Run immediately on startup
    runDailyTasks();

    // Schedule for midnight every day
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const timeUntilMidnight = tomorrow - now;

    setTimeout(() => {
        runDailyTasks();
        // Then run every 24 hours
        setInterval(runDailyTasks, 24 * 60 * 60 * 1000);
    }, timeUntilMidnight);

    console.log('Daily tasks scheduled');
}

module.exports = {
    runDailyTasks,
    detectOverdueCylinders,
    scheduleDailyTasks
};
