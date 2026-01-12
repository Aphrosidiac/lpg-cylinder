const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initDatabase } = require('./database/db');
const { scheduleDailyTasks } = require('./src/utils/automation');

// Auth
const auth = require('./src/auth/auth');
const { hashPassword } = require('./src/auth/password');

// Models
const cylinder = require('./src/models/cylinder');
const dispatch = require('./src/models/dispatch');
const returnModel = require('./src/models/return');
const stock = require('./src/models/stock');
const audit = require('./src/models/audit');

// Queries
const {
    userQueries,
    lorryQueries,
    driverQueries,
    salesOrderQueries,
    discrepancyQueries
} = require('./database/queries');

// CSV Export
const csvExport = require('./src/utils/csv-export');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        title: 'LPG Cylinder Management System',
        icon: path.join(__dirname, 'assets', 'icon.png') // Optional
    });

    mainWindow.loadFile('renderer/index.html');

    // Open DevTools in development
    // mainWindow.webContents.openDevTools();

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(async () => {
    // Initialize database
    console.log('Initializing database...');
    await initDatabase();

    // Schedule daily automation tasks
    scheduleDailyTasks();

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers

// Authentication
ipcMain.handle('auth:login', async (event, username, password) => {
    return await auth.login(username, password);
});

ipcMain.handle('auth:logout', () => {
    auth.logout();
    return { success: true };
});

ipcMain.handle('auth:getCurrentUser', () => {
    return auth.getCurrentUser();
});

// Users
ipcMain.handle('users:getAll', () => {
    return userQueries.getAll();
});

ipcMain.handle('users:create', async (event, userData) => {
    const passwordHash = await hashPassword(userData.password);
    return userQueries.create(userData.username, passwordHash, userData.fullName, userData.role);
});

ipcMain.handle('users:updatePassword', async (event, userId, newPassword) => {
    const passwordHash = await hashPassword(newPassword);
    return userQueries.updatePassword(userId, passwordHash);
});

ipcMain.handle('users:delete', (event, userId) => {
    return userQueries.delete(userId);
});

// Cylinders
ipcMain.handle('cylinders:getAll', () => {
    return cylinder.getAllCylinders();
});

ipcMain.handle('cylinders:getByStatus', (event, status) => {
    return cylinder.getCylindersByStatus(status);
});

ipcMain.handle('cylinders:getStockCounts', () => {
    return cylinder.getStockCounts();
});

ipcMain.handle('cylinders:create', (event, serialNumber, isFull) => {
    return cylinder.createCylinder(serialNumber, isFull);
});

// Lorries
ipcMain.handle('lorries:getAll', () => {
    return lorryQueries.getAll();
});

ipcMain.handle('lorries:create', (event, registrationNumber, capacity) => {
    return lorryQueries.create(registrationNumber, capacity);
});

// Drivers
ipcMain.handle('drivers:getAll', () => {
    return driverQueries.getAll();
});

ipcMain.handle('drivers:create', (event, name, contactNumber, lorryId) => {
    return driverQueries.create(name, contactNumber, lorryId);
});

// Sales Orders
ipcMain.handle('orders:getAll', () => {
    return salesOrderQueries.getAll();
});

// Dispatch
ipcMain.handle('dispatch:getAll', () => {
    return dispatch.getAllDispatches();
});

ipcMain.handle('dispatch:getActive', () => {
    return dispatch.getActiveDispatches();
});

ipcMain.handle('dispatch:create', (event, dispatchData) => {
    return dispatch.createDispatch(dispatchData);
});

// Return
ipcMain.handle('return:getAll', () => {
    return returnModel.getAllReturns();
});

ipcMain.handle('return:create', (event, returnData) => {
    return returnModel.createReturn(returnData);
});

// Stock
ipcMain.handle('stock:getCurrent', () => {
    return stock.getCurrentStock();
});

ipcMain.handle('stock:getHistory', () => {
    return stock.getStockHistory();
});

ipcMain.handle('stock:getStatistics', () => {
    return stock.getStockStatistics();
});

ipcMain.handle('stock:createSnapshot', () => {
    return stock.createStockSnapshot();
});

// Discrepancies
ipcMain.handle('discrepancies:getAll', () => {
    return discrepancyQueries.getAll();
});

ipcMain.handle('discrepancies:getUnresolved', () => {
    return discrepancyQueries.getUnresolved();
});

ipcMain.handle('discrepancies:updateStatus', (event, discrepancyId, status, notes) => {
    return discrepancyQueries.updateStatus(discrepancyId, status, notes);
});

// Audit Log
ipcMain.handle('audit:getAll', (event, limit) => {
    return audit.getAllLogs(limit);
});

ipcMain.handle('audit:getByUser', (event, userId, limit) => {
    return audit.getLogsByUser(userId, limit);
});

ipcMain.handle('audit:create', (event, userId, action, entityType, entityId, details) => {
    return audit.createLog(userId, action, entityType, entityId, details);
});

// CSV Export
ipcMain.handle('export:stockReport', (event, stockData) => {
    return csvExport.exportStockReport(stockData);
});

ipcMain.handle('export:dispatchReturnReport', (event, dispatches, returns) => {
    return csvExport.exportDispatchReturnReport(dispatches, returns);
});

ipcMain.handle('export:cylinderList', (event, cylinders) => {
    return csvExport.exportCylinderList(cylinders);
});

ipcMain.handle('export:discrepancyReport', (event, discrepancies) => {
    return csvExport.exportDiscrepancyReport(discrepancies);
});

console.log('LPG Cylinder Management System - Electron App Started');
