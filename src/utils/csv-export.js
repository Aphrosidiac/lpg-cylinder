const Papa = require('papaparse');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

/**
 * Export data to CSV file
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of file to create
 * @param {Array} fields - Optional array of field names to include
 */
function exportToCSV(data, filename, fields = null) {
    try {
        // Use Downloads folder
        const downloadsPath = app.getPath('downloads');
        const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
        const fullFilename = `${filename}_${timestamp}.csv`;
        const filePath = path.join(downloadsPath, fullFilename);

        // Convert to CSV
        const csv = Papa.unparse(data, {
            fields: fields,
            header: true
        });

        // Write to file
        fs.writeFileSync(filePath, csv, 'utf8');

        return {
            success: true,
            message: 'Export successful',
            filePath: filePath
        };

    } catch (error) {
        console.error('CSV export error:', error);
        return {
            success: false,
            message: error.message
        };
    }
}

/**
 * Export stock report
 * @param {Object} stockData - Stock data to export
 */
function exportStockReport(stockData) {
    const data = [
        { Item: 'Total Cylinders', Count: stockData.total },
        { Item: 'In Store (Full)', Count: stockData.in_store_full },
        { Item: 'In Store (Empty)', Count: stockData.in_store_empty },
        { Item: 'On Truck (Full)', Count: stockData.on_truck_full },
        { Item: 'On Truck (Empty)', Count: stockData.on_truck_empty },
        { Item: 'Returned Full', Count: stockData.returned_full },
        { Item: 'Returned Empty', Count: stockData.returned_empty }
    ];

    return exportToCSV(data, 'stock_report');
}

/**
 * Export dispatch and return report
 * @param {Array} dispatches - Dispatch records
 * @param {Array} returns - Return records
 */
function exportDispatchReturnReport(dispatches, returns) {
    const data = dispatches.map(dispatch => {
        const returnRecord = returns.find(r => r.dispatch_id === dispatch.id);

        return {
            'Order Number': dispatch.order_number || '',
            'Lorry': dispatch.lorry_number || '',
            'Driver': dispatch.driver_name || '',
            'Dispatch Date': dispatch.dispatch_date || '',
            'Dispatched Cylinders': dispatch.full_cylinders || 0,
            'Returned Full': returnRecord ? returnRecord.full_returned : 0,
            'Returned Empty': returnRecord ? returnRecord.empty_returned : 0,
            'Total Returned': returnRecord ? returnRecord.total_returned : 0,
            'Discrepancy': returnRecord ? returnRecord.discrepancy : 0,
            'Status': dispatch.status || ''
        };
    });

    return exportToCSV(data, 'dispatch_return_report');
}

/**
 * Export cylinder list
 * @param {Array} cylinders - Cylinder records
 */
function exportCylinderList(cylinders) {
    const data = cylinders.map(cylinder => ({
        'Serial Number': cylinder.serial_number,
        'Status': cylinder.status,
        'Is Full': cylinder.is_full ? 'Yes' : 'No',
        'Current Lorry': cylinder.lorry_number || 'N/A',
        'Last Updated': cylinder.updated_at
    }));

    return exportToCSV(data, 'cylinder_list');
}

/**
 * Export discrepancy report
 * @param {Array} discrepancies - Discrepancy records
 */
function exportDiscrepancyReport(discrepancies) {
    const data = discrepancies.map(disc => ({
        'Order Number': disc.order_number || '',
        'Lorry': disc.lorry_number || '',
        'Driver': disc.driver_name || '',
        'Type': disc.discrepancy_type,
        'Expected': disc.expected_count,
        'Actual': disc.actual_count,
        'Missing': disc.missing_count,
        'Status': disc.status,
        'Detected At': disc.detected_at,
        'Notes': disc.notes || ''
    }));

    return exportToCSV(data, 'discrepancy_report');
}

module.exports = {
    exportToCSV,
    exportStockReport,
    exportDispatchReturnReport,
    exportCylinderList,
    exportDiscrepancyReport
};
