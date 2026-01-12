-- LPG Cylinder Management System - Database Schema

-- Users Table
CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('Admin', 'Store', 'Driver', 'Manager')),
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Cylinders Table
CREATE TABLE IF NOT EXISTS Cylinders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    serial_number TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'IN_STORE' CHECK(status IN ('IN_STORE', 'ON_TRUCK', 'RETURNED_FULL', 'RETURNED_EMPTY')),
    is_full INTEGER DEFAULT 1,
    current_lorry_id INTEGER,
    last_dispatch_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (current_lorry_id) REFERENCES Lorries(id)
);

-- Lorries Table
CREATE TABLE IF NOT EXISTS Lorries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_number TEXT NOT NULL UNIQUE,
    capacity INTEGER NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Drivers Table
CREATE TABLE IF NOT EXISTS Drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact_number TEXT,
    lorry_id INTEGER,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lorry_id) REFERENCES Lorries(id)
);

-- Sales Orders Table
CREATE TABLE IF NOT EXISTS SalesOrders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    customer_name TEXT,
    lorry_id INTEGER,
    driver_id INTEGER,
    total_cylinders INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Dispatched', 'Returned', 'Completed')),
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lorry_id) REFERENCES Lorries(id),
    FOREIGN KEY (driver_id) REFERENCES Drivers(id),
    FOREIGN KEY (created_by) REFERENCES Users(id)
);

-- Dispatch Records Table
CREATE TABLE IF NOT EXISTS DispatchRecords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    lorry_id INTEGER NOT NULL,
    driver_id INTEGER NOT NULL,
    full_cylinders INTEGER NOT NULL,
    dispatch_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'Active' CHECK(status IN ('Active', 'Returned', 'Partial')),
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES SalesOrders(id),
    FOREIGN KEY (lorry_id) REFERENCES Lorries(id),
    FOREIGN KEY (driver_id) REFERENCES Drivers(id),
    FOREIGN KEY (created_by) REFERENCES Users(id)
);

-- Return Records Table
CREATE TABLE IF NOT EXISTS ReturnRecords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dispatch_id INTEGER NOT NULL,
    full_returned INTEGER NOT NULL,
    empty_returned INTEGER NOT NULL,
    total_returned INTEGER NOT NULL,
    discrepancy INTEGER DEFAULT 0,
    return_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dispatch_id) REFERENCES DispatchRecords(id),
    FOREIGN KEY (created_by) REFERENCES Users(id)
);

-- Stock Snapshots Table
CREATE TABLE IF NOT EXISTS StockSnapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    snapshot_date DATE NOT NULL,
    total_cylinders INTEGER NOT NULL,
    in_store_full INTEGER NOT NULL,
    in_store_empty INTEGER NOT NULL,
    on_truck INTEGER NOT NULL,
    returned_full INTEGER NOT NULL,
    returned_empty INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Discrepancy Records Table
CREATE TABLE IF NOT EXISTS DiscrepancyRecords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dispatch_id INTEGER NOT NULL,
    return_id INTEGER,
    expected_count INTEGER NOT NULL,
    actual_count INTEGER NOT NULL,
    missing_count INTEGER NOT NULL,
    discrepancy_type TEXT NOT NULL CHECK(discrepancy_type IN ('Missing', 'Excess', 'Overdue')),
    status TEXT NOT NULL DEFAULT 'Unresolved' CHECK(status IN ('Unresolved', 'Investigating', 'Resolved')),
    notes TEXT,
    detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    FOREIGN KEY (dispatch_id) REFERENCES DispatchRecords(id),
    FOREIGN KEY (return_id) REFERENCES ReturnRecords(id)
);

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS AuditLogs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id INTEGER,
    details TEXT,
    ip_address TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id)
);

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_cylinders_status ON Cylinders(status);
CREATE INDEX IF NOT EXISTS idx_cylinders_serial ON Cylinders(serial_number);
CREATE INDEX IF NOT EXISTS idx_dispatch_status ON DispatchRecords(status);
CREATE INDEX IF NOT EXISTS idx_dispatch_date ON DispatchRecords(dispatch_date);
CREATE INDEX IF NOT EXISTS idx_return_date ON ReturnRecords(return_date);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON AuditLogs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_user ON AuditLogs(user_id);
CREATE INDEX IF NOT EXISTS idx_discrepancy_status ON DiscrepancyRecords(status);
