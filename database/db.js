const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'lpg-cylinder.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let db = null;
let SQL = null;

/**
 * Initialize database connection
 */
async function initDatabase() {
    try {
        // Initialize SQL.js
        SQL = await initSqlJs();

        // Check if database file exists
        if (fs.existsSync(DB_PATH)) {
            // Load existing database
            const buffer = fs.readFileSync(DB_PATH);
            db = new SQL.Database(buffer);
            console.log('Existing database loaded');
        } else {
            // Create new database
            db = new SQL.Database();
            console.log('New database created');
            createSchema();
            saveDatabase();
        }

        console.log('Database connected successfully');
        return db;
    } catch (error) {
        console.error('Database initialization error:', error);
        throw error;
    }
}

/**
 * Create database schema from schema.sql
 */
function createSchema() {
    try {
        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        db.run(schema);
        console.log('Database schema created successfully');
    } catch (error) {
        console.error('Schema creation error:', error);
        throw error;
    }
}

/**
 * Save database to file
 */
function saveDatabase() {
    try {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(DB_PATH, buffer);
    } catch (error) {
        console.error('Database save error:', error);
        throw error;
    }
}

/**
 * Get database instance
 */
function getDatabase() {
    if (!db) {
        throw new Error('Database not initialized. Call initDatabase() first.');
    }
    return db;
}

/**
 * Close database connection
 */
function closeDatabase() {
    if (db) {
        saveDatabase();
        db.close();
        db = null;
        console.log('Database connection closed');
    }
}

/**
 * Execute a query with parameters
 */
function query(sql, params = []) {
    const database = getDatabase();
    try {
        const stmt = database.prepare(sql);
        stmt.bind(params);

        const results = [];
        while (stmt.step()) {
            results.push(stmt.getAsObject());
        }
        stmt.free();

        // Auto-save after query
        saveDatabase();

        return results;
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

/**
 * Execute a single row query
 */
function queryOne(sql, params = []) {
    const database = getDatabase();
    try {
        const stmt = database.prepare(sql);
        stmt.bind(params);

        let result = null;
        if (stmt.step()) {
            result = stmt.getAsObject();
        }
        stmt.free();

        return result;
    } catch (error) {
        console.error('Query one error:', error);
        throw error;
    }
}

/**
 * Execute an insert/update/delete query
 */
function execute(sql, params = []) {
    const database = getDatabase();
    try {
        const stmt = database.prepare(sql);
        stmt.bind(params);
        stmt.step();
        stmt.free();

        // Get last insert row ID and changes
        const lastID = database.exec("SELECT last_insert_rowid() as id")[0]?.values[0]?.[0];
        const changes = database.getRowsModified();

        // Auto-save after execute
        saveDatabase();

        return {
            lastInsertRowid: lastID,
            changes: changes
        };
    } catch (error) {
        console.error('Execute error:', error);
        throw error;
    }
}

/**
 * Execute multiple statements in a transaction
 */
function transaction(callback) {
    const database = getDatabase();
    try {
        database.run('BEGIN TRANSACTION');
        const result = callback();
        database.run('COMMIT');
        saveDatabase();
        return result;
    } catch (error) {
        database.run('ROLLBACK');
        console.error('Transaction error:', error);
        throw error;
    }
}

module.exports = {
    initDatabase,
    getDatabase,
    closeDatabase,
    query,
    queryOne,
    execute,
    transaction,
    saveDatabase
};
