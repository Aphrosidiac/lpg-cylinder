const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('api', {
    // Authentication
    auth: {
        login: (username, password) => ipcRenderer.invoke('auth:login', username, password),
        logout: () => ipcRenderer.invoke('auth:logout'),
        getCurrentUser: () => ipcRenderer.invoke('auth:getCurrentUser')
    },

    // Users
    users: {
        getAll: () => ipcRenderer.invoke('users:getAll'),
        create: (userData) => ipcRenderer.invoke('users:create', userData),
        updatePassword: (userId, newPassword) => ipcRenderer.invoke('users:updatePassword', userId, newPassword),
        delete: (userId) => ipcRenderer.invoke('users:delete', userId)
    },

    // Cylinders
    cylinders: {
        getAll: () => ipcRenderer.invoke('cylinders:getAll'),
        getByStatus: (status) => ipcRenderer.invoke('cylinders:getByStatus', status),
        getStockCounts: () => ipcRenderer.invoke('cylinders:getStockCounts'),
        create: (serialNumber, isFull) => ipcRenderer.invoke('cylinders:create', serialNumber, isFull)
    },

    // Lorries
    lorries: {
        getAll: () => ipcRenderer.invoke('lorries:getAll'),
        create: (registrationNumber, capacity) => ipcRenderer.invoke('lorries:create', registrationNumber, capacity)
    },

    // Drivers
    drivers: {
        getAll: () => ipcRenderer.invoke('drivers:getAll'),
        create: (name, contactNumber, lorryId) => ipcRenderer.invoke('drivers:create', name, contactNumber, lorryId)
    },

    // Sales Orders
    orders: {
        getAll: () => ipcRenderer.invoke('orders:getAll')
    },

    // Dispatch
    dispatch: {
        getAll: () => ipcRenderer.invoke('dispatch:getAll'),
        getActive: () => ipcRenderer.invoke('dispatch:getActive'),
        create: (dispatchData) => ipcRenderer.invoke('dispatch:create', dispatchData)
    },

    // Return
    return: {
        getAll: () => ipcRenderer.invoke('return:getAll'),
        create: (returnData) => ipcRenderer.invoke('return:create', returnData)
    },

    // Stock
    stock: {
        getCurrent: () => ipcRenderer.invoke('stock:getCurrent'),
        getHistory: () => ipcRenderer.invoke('stock:getHistory'),
        getStatistics: () => ipcRenderer.invoke('stock:getStatistics'),
        createSnapshot: () => ipcRenderer.invoke('stock:createSnapshot')
    },

    // Discrepancies
    discrepancies: {
        getAll: () => ipcRenderer.invoke('discrepancies:getAll'),
        getUnresolved: () => ipcRenderer.invoke('discrepancies:getUnresolved'),
        updateStatus: (discrepancyId, status, notes) => ipcRenderer.invoke('discrepancies:updateStatus', discrepancyId, status, notes)
    },

    // Audit Log
    audit: {
        getAll: (limit) => ipcRenderer.invoke('audit:getAll', limit),
        getByUser: (userId, limit) => ipcRenderer.invoke('audit:getByUser', userId, limit),
        create: (userId, action, entityType, entityId, details) => ipcRenderer.invoke('audit:create', userId, action, entityType, entityId, details)
    },

    // CSV Export
    export: {
        stockReport: (stockData) => ipcRenderer.invoke('export:stockReport', stockData),
        dispatchReturnReport: (dispatches, returns) => ipcRenderer.invoke('export:dispatchReturnReport', dispatches, returns),
        cylinderList: (cylinders) => ipcRenderer.invoke('export:cylinderList', cylinders),
        discrepancyReport: (discrepancies) => ipcRenderer.invoke('export:discrepancyReport', discrepancies)
    }
});
