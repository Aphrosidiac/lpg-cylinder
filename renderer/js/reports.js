// Reports page logic

async function init() {
    await loadSummary();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('exportStockBtn').addEventListener('click', exportStockReport);
    document.getElementById('exportDispatchReturnBtn').addEventListener('click', exportDispatchReturnReport);
    document.getElementById('exportCylindersBtn').addEventListener('click', exportCylindersList);
    document.getElementById('exportDiscrepanciesBtn').addEventListener('click', exportDiscrepanciesReport);
}

async function loadSummary() {
    try {
        const stock = await window.api.stock.getCurrent();
        const discrepancies = await window.api.discrepancies.getUnresolved();

        document.getElementById('summaryTotal').textContent = stock.total || 0;
        document.getElementById('summaryInStoreFull').textContent = stock.in_store_full || 0;
        document.getElementById('summaryInStoreEmpty').textContent = stock.in_store_empty || 0;
        document.getElementById('summaryOnTruck').textContent = stock.on_truck || 0;
        document.getElementById('summaryDiscrepancies').textContent = discrepancies.length;
    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

async function exportStockReport() {
    try {
        const stock = await window.api.stock.getCurrent();
        const result = await window.api.export.stockReport(stock);

        if (result.success) {
            showAlert(`Stock report exported successfully to: ${result.filePath}`, 'success');
        } else {
            showAlert('Failed to export stock report', 'error');
        }
    } catch (error) {
        showAlert('Export error: ' + error.message, 'error');
    }
}

async function exportDispatchReturnReport() {
    try {
        const dispatches = await window.api.dispatch.getAll();
        const returns = await window.api.return.getAll();
        const result = await window.api.export.dispatchReturnReport(dispatches, returns);

        if (result.success) {
            showAlert(`Dispatch & Return report exported to: ${result.filePath}`, 'success');
        } else {
            showAlert('Failed to export dispatch & return report', 'error');
        }
    } catch (error) {
        showAlert('Export error: ' + error.message, 'error');
    }
}

async function exportCylindersList() {
    try {
        const cylinders = await window.api.cylinders.getAll();
        const result = await window.api.export.cylinderList(cylinders);

        if (result.success) {
            showAlert(`Cylinder list exported to: ${result.filePath}`, 'success');
        } else {
            showAlert('Failed to export cylinder list', 'error');
        }
    } catch (error) {
        showAlert('Export error: ' + error.message, 'error');
    }
}

async function exportDiscrepanciesReport() {
    try {
        const discrepancies = await window.api.discrepancies.getAll();
        const result = await window.api.export.discrepancyReport(discrepancies);

        if (result.success) {
            showAlert(`Discrepancy report exported to: ${result.filePath}`, 'success');
        } else {
            showAlert('Failed to export discrepancy report', 'error');
        }
    } catch (error) {
        showAlert('Export error: ' + error.message, 'error');
    }
}

init();
