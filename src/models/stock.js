const { stockSnapshotQueries } = require('../../database/queries');
const { getStockCounts } = require('./cylinder');

/**
 * Get current stock status
 */
function getCurrentStock() {
    return getStockCounts();
}

/**
 * Get stock snapshots history
 * @param {number} limit - Number of snapshots to retrieve
 */
function getStockHistory(limit = 30) {
    return stockSnapshotQueries.getAll();
}

/**
 * Get stock snapshot by date
 * @param {string} date - Date in YYYY-MM-DD format
 */
function getStockByDate(date) {
    return stockSnapshotQueries.getByDate(date);
}

/**
 * Create a stock snapshot for current date
 */
function createStockSnapshot() {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Check if snapshot already exists for today
        const existing = stockSnapshotQueries.getByDate(today);
        if (existing) {
            console.log('Stock snapshot already exists for today');
            return { success: true, message: 'Snapshot already exists', existing: true };
        }

        // Get current stock counts
        const stock = getStockCounts();

        // Create snapshot
        stockSnapshotQueries.create(
            today,
            stock.total,
            stock.in_store_full,
            stock.in_store_empty,
            stock.on_truck,
            stock.returned_full,
            stock.returned_empty
        );

        console.log(`Stock snapshot created for ${today}`);
        return { success: true, message: 'Snapshot created successfully' };

    } catch (error) {
        console.error('Stock snapshot error:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Get stock statistics for dashboard
 */
function getStockStatistics() {
    const stock = getStockCounts();
    const history = stockSnapshotQueries.getAll();

    // Calculate 7-day trend
    const last7Days = history.slice(0, 7).reverse();

    return {
        current: stock,
        trend: last7Days,
        summary: {
            total_cylinders: stock.total,
            in_store: stock.in_store,
            on_truck: stock.on_truck,
            full_percentage: stock.total > 0
                ? Math.round(((stock.in_store_full + stock.on_truck_full) / stock.total) * 100)
                : 0,
            utilization_percentage: stock.total > 0
                ? Math.round((stock.on_truck / stock.total) * 100)
                : 0
        }
    };
}

module.exports = {
    getCurrentStock,
    getStockHistory,
    getStockByDate,
    createStockSnapshot,
    getStockStatistics
};
