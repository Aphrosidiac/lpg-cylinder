const { query, queryOne, execute } = require('./db');

/**
 * User Queries
 */
const userQueries = {
    findByUsername: (username) => {
        return queryOne('SELECT * FROM Users WHERE username = ?', [username]);
    },

    findById: (id) => {
        return queryOne('SELECT * FROM Users WHERE id = ?', [id]);
    },

    getAll: () => {
        return query('SELECT id, username, full_name, role, is_active, created_at FROM Users ORDER BY created_at DESC');
    },

    create: (username, passwordHash, fullName, role) => {
        return execute(
            'INSERT INTO Users (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)',
            [username, passwordHash, fullName, role]
        );
    },

    updatePassword: (userId, passwordHash) => {
        return execute('UPDATE Users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [passwordHash, userId]);
    },

    delete: (userId) => {
        return execute('UPDATE Users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [userId]);
    }
};

/**
 * Cylinder Queries
 */
const cylinderQueries = {
    getAll: () => {
        return query(`
            SELECT c.*, l.registration_number as lorry_number 
            FROM Cylinders c 
            LEFT JOIN Lorries l ON c.current_lorry_id = l.id 
            ORDER BY c.serial_number
        `);
    },

    getByStatus: (status) => {
        return query('SELECT * FROM Cylinders WHERE status = ? ORDER BY serial_number', [status]);
    },

    getBySerialNumber: (serialNumber) => {
        return queryOne('SELECT * FROM Cylinders WHERE serial_number = ?', [serialNumber]);
    },

    create: (serialNumber, isFull) => {
        return execute(
            'INSERT INTO Cylinders (serial_number, is_full, status) VALUES (?, ?, ?)',
            [serialNumber, isFull, 'IN_STORE']
        );
    },

    updateStatus: (cylinderId, status, lorryId = null) => {
        if (lorryId) {
            return execute(
                'UPDATE Cylinders SET status = ?, current_lorry_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [status, lorryId, cylinderId]
            );
        }
        return execute(
            'UPDATE Cylinders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, cylinderId]
        );
    },

    bulkUpdateStatus: (ids, status, lorryId = null) => {
        const placeholders = ids.map(() => '?').join(',');
        if (lorryId) {
            return execute(
                `UPDATE Cylinders SET status = ?, current_lorry_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id IN (${placeholders})`,
                [status, lorryId, ...ids]
            );
        }
        return execute(
            `UPDATE Cylinders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id IN (${placeholders})`,
            [status, ...ids]
        );
    },

    getStockCounts: () => {
        return query(`
            SELECT 
                status,
                COUNT(*) as count,
                SUM(CASE WHEN is_full = 1 THEN 1 ELSE 0 END) as full_count,
                SUM(CASE WHEN is_full = 0 THEN 1 ELSE 0 END) as empty_count
            FROM Cylinders
            GROUP BY status
        `);
    }
};

/**
 * Lorry Queries
 */
const lorryQueries = {
    getAll: () => {
        return query('SELECT * FROM Lorries WHERE is_active = 1 ORDER BY registration_number');
    },

    getById: (id) => {
        return queryOne('SELECT * FROM Lorries WHERE id = ?', [id]);
    },

    create: (registrationNumber, capacity) => {
        return execute(
            'INSERT INTO Lorries (registration_number, capacity) VALUES (?, ?)',
            [registrationNumber, capacity]
        );
    }
};

/**
 * Driver Queries
 */
const driverQueries = {
    getAll: () => {
        return query(`
            SELECT d.*, l.registration_number as lorry_number 
            FROM Drivers d 
            LEFT JOIN Lorries l ON d.lorry_id = l.id 
            WHERE d.is_active = 1 
            ORDER BY d.name
        `);
    },

    getById: (id) => {
        return queryOne('SELECT * FROM Drivers WHERE id = ?', [id]);
    },

    create: (name, contactNumber, lorryId) => {
        return execute(
            'INSERT INTO Drivers (name, contact_number, lorry_id) VALUES (?, ?, ?)',
            [name, contactNumber, lorryId]
        );
    }
};

/**
 * Sales Order Queries
 */
const salesOrderQueries = {
    getAll: () => {
        return query(`
            SELECT so.*, 
                   l.registration_number as lorry_number,
                   d.name as driver_name,
                   u.full_name as created_by_name
            FROM SalesOrders so
            LEFT JOIN Lorries l ON so.lorry_id = l.id
            LEFT JOIN Drivers d ON so.driver_id = d.id
            LEFT JOIN Users u ON so.created_by = u.id
            ORDER BY so.created_at DESC
        `);
    },

    getById: (id) => {
        return queryOne('SELECT * FROM SalesOrders WHERE id = ?', [id]);
    },

    create: (orderNumber, customerName, lorryId, driverId, totalCylinders, createdBy) => {
        return execute(
            'INSERT INTO SalesOrders (order_number, customer_name, lorry_id, driver_id, total_cylinders, created_by) VALUES (?, ?, ?, ?, ?, ?)',
            [orderNumber, customerName, lorryId, driverId, totalCylinders, createdBy]
        );
    },

    updateStatus: (orderId, status) => {
        return execute(
            'UPDATE SalesOrders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, orderId]
        );
    }
};

/**
 * Dispatch Record Queries
 */
const dispatchQueries = {
    getAll: () => {
        return query(`
            SELECT dr.*, 
                   so.order_number,
                   l.registration_number as lorry_number,
                   d.name as driver_name,
                   u.full_name as created_by_name
            FROM DispatchRecords dr
            LEFT JOIN SalesOrders so ON dr.order_id = so.id
            LEFT JOIN Lorries l ON dr.lorry_id = l.id
            LEFT JOIN Drivers d ON dr.driver_id = d.id
            LEFT JOIN Users u ON dr.created_by = u.id
            ORDER BY dr.dispatch_date DESC
        `);
    },

    getActive: () => {
        return query(`
            SELECT dr.*, 
                   so.order_number,
                   l.registration_number as lorry_number,
                   d.name as driver_name
            FROM DispatchRecords dr
            LEFT JOIN SalesOrders so ON dr.order_id = so.id
            LEFT JOIN Lorries l ON dr.lorry_id = l.id
            LEFT JOIN Drivers d ON dr.driver_id = d.id
            WHERE dr.status = 'Active'
            ORDER BY dr.dispatch_date DESC
        `);
    },

    getById: (id) => {
        return queryOne('SELECT * FROM DispatchRecords WHERE id = ?', [id]);
    },

    create: (orderId, lorryId, driverId, fullCylinders, createdBy) => {
        return execute(
            'INSERT INTO DispatchRecords (order_id, lorry_id, driver_id, full_cylinders, created_by) VALUES (?, ?, ?, ?, ?)',
            [orderId, lorryId, driverId, fullCylinders, createdBy]
        );
    },

    updateStatus: (dispatchId, status) => {
        return execute(
            'UPDATE DispatchRecords SET status = ? WHERE id = ?',
            [status, dispatchId]
        );
    }
};

/**
 * Return Record Queries
 */
const returnQueries = {
    getAll: () => {
        return query(`
            SELECT rr.*, 
                   dr.order_id,
                   so.order_number,
                   l.registration_number as lorry_number,
                   d.name as driver_name,
                   u.full_name as created_by_name
            FROM ReturnRecords rr
            LEFT JOIN DispatchRecords dr ON rr.dispatch_id = dr.id
            LEFT JOIN SalesOrders so ON dr.order_id = so.id
            LEFT JOIN Lorries l ON dr.lorry_id = l.id
            LEFT JOIN Drivers d ON dr.driver_id = d.id
            LEFT JOIN Users u ON rr.created_by = u.id
            ORDER BY rr.return_date DESC
        `);
    },

    getById: (id) => {
        return queryOne('SELECT * FROM ReturnRecords WHERE id = ?', [id]);
    },

    getByDispatchId: (dispatchId) => {
        return queryOne('SELECT * FROM ReturnRecords WHERE dispatch_id = ?', [dispatchId]);
    },

    create: (dispatchId, fullReturned, emptyReturned, totalReturned, discrepancy, notes, createdBy) => {
        return execute(
            'INSERT INTO ReturnRecords (dispatch_id, full_returned, empty_returned, total_returned, discrepancy, notes, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [dispatchId, fullReturned, emptyReturned, totalReturned, discrepancy, notes, createdBy]
        );
    }
};

/**
 * Stock Snapshot Queries
 */
const stockSnapshotQueries = {
    getAll: () => {
        return query('SELECT * FROM StockSnapshots ORDER BY snapshot_date DESC LIMIT 30');
    },

    getByDate: (date) => {
        return queryOne('SELECT * FROM StockSnapshots WHERE snapshot_date = ?', [date]);
    },

    create: (date, totalCylinders, inStoreFull, inStoreEmpty, onTruck, returnedFull, returnedEmpty) => {
        return execute(
            'INSERT INTO StockSnapshots (snapshot_date, total_cylinders, in_store_full, in_store_empty, on_truck, returned_full, returned_empty) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [date, totalCylinders, inStoreFull, inStoreEmpty, onTruck, returnedFull, returnedEmpty]
        );
    }
};

/**
 * Discrepancy Record Queries
 */
const discrepancyQueries = {
    getAll: () => {
        return query(`
            SELECT disc.*,
                   dr.order_id,
                   so.order_number,
                   l.registration_number as lorry_number,
                   d.name as driver_name
            FROM DiscrepancyRecords disc
            LEFT JOIN DispatchRecords dr ON disc.dispatch_id = dr.id
            LEFT JOIN SalesOrders so ON dr.order_id = so.id
            LEFT JOIN Lorries l ON dr.lorry_id = l.id
            LEFT JOIN Drivers d ON dr.driver_id = d.id
            ORDER BY disc.detected_at DESC
        `);
    },

    getUnresolved: () => {
        return query(`
            SELECT disc.*,
                   dr.order_id,
                   so.order_number
            FROM DiscrepancyRecords disc
            LEFT JOIN DispatchRecords dr ON disc.dispatch_id = dr.id
            LEFT JOIN SalesOrders so ON dr.order_id = so.id
            WHERE disc.status = 'Unresolved'
            ORDER BY disc.detected_at DESC
        `);
    },

    create: (dispatchId, returnId, expectedCount, actualCount, missingCount, discrepancyType, notes) => {
        return execute(
            'INSERT INTO DiscrepancyRecords (dispatch_id, return_id, expected_count, actual_count, missing_count, discrepancy_type, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [dispatchId, returnId, expectedCount, actualCount, missingCount, discrepancyType, notes]
        );
    },

    updateStatus: (discrepancyId, status, notes) => {
        return execute(
            'UPDATE DiscrepancyRecords SET status = ?, notes = ?, resolved_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, notes, discrepancyId]
        );
    }
};

/**
 * Audit Log Queries
 */
const auditLogQueries = {
    getAll: (limit = 100) => {
        return query(`
            SELECT al.*, u.full_name as user_name
            FROM AuditLogs al
            LEFT JOIN Users u ON al.user_id = u.id
            ORDER BY al.timestamp DESC
            LIMIT ?
        `, [limit]);
    },

    create: (userId, action, entityType, entityId, details, ipAddress = null) => {
        return execute(
            'INSERT INTO AuditLogs (user_id, action, entity_type, entity_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, action, entityType, entityId, details, ipAddress]
        );
    },

    getByUser: (userId, limit = 50) => {
        return query('SELECT * FROM AuditLogs WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?', [userId, limit]);
    },

    getByAction: (action, limit = 50) => {
        return query('SELECT * FROM AuditLogs WHERE action = ? ORDER BY timestamp DESC LIMIT ?', [action, limit]);
    }
};

module.exports = {
    userQueries,
    cylinderQueries,
    lorryQueries,
    driverQueries,
    salesOrderQueries,
    dispatchQueries,
    returnQueries,
    stockSnapshotQueries,
    discrepancyQueries,
    auditLogQueries
};
