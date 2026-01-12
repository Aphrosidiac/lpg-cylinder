// Stock page logic

let allCylinders = [];

async function init() {
    await loadStock();
    await loadCylinders();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('refreshBtn').addEventListener('click', init);
    document.getElementById('searchInput').addEventListener('input', filterCylinders);
    document.getElementById('statusFilter').addEventListener('change', filterCylinders);
}

async function loadStock() {
    try {
        const stock = await window.api.stock.getCurrent();
        updateStockCards(stock);
    } catch (error) {
        console.error('Error loading stock:', error);
    }
}

function updateStockCards(stock) {
    document.getElementById('inStoreFull').textContent = stock.in_store_full || 0;
    document.getElementById('inStoreEmpty').textContent = stock.in_store_empty || 0;
    document.getElementById('onTruckFull').textContent = stock.on_truck_full || 0;
    document.getElementById('onTruckEmpty').textContent = stock.on_truck_empty || 0;
}

async function loadCylinders() {
    try {
        allCylinders = await window.api.cylinders.getAll();
        renderCylinders(allCylinders);
    } catch (error) {
        console.error('Error loading cylinders:', error);
    }
}

function renderCylinders(cylinders) {
    const tbody = document.getElementById('cylindersTableBody');

    if (cylinders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No cylinders found</td></tr>';
        return;
    }

    tbody.innerHTML = cylinders.map(cylinder => `
        <tr>
            <td>${cylinder.serial_number}</td>
            <td>${getStatusBadge(cylinder.status)}</td>
            <td>${cylinder.is_full ? '✅ Full' : '⚪ Empty'}</td>
            <td>${cylinder.lorry_number || 'N/A'}</td>
            <td>${formatDate(cylinder.updated_at)}</td>
        </tr>
    `).join('');
}

function filterCylinders() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;

    let filtered = allCylinders;

    // Filter by status
    if (statusFilter) {
        filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(c =>
            c.serial_number.toLowerCase().includes(searchTerm)
        );
    }

    renderCylinders(filtered);
}

init();
