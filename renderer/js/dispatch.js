// Dispatch page logic

async function init() {
    await loadLorries();
    await loadDrivers();
    await loadDispatches();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('newDispatchBtn').addEventListener('click', showDispatchForm);
    document.getElementById('cancelFormBtn').addEventListener('click', hideDispatchForm);
    document.getElementById('dispatchForm').addEventListener('submit', handleDispatchSubmit);
}

function showDispatchForm() {
    document.getElementById('dispatchFormContainer').classList.remove('hidden');
    document.getElementById('newDispatchBtn').style.display = 'none';
}

function hideDispatchForm() {
    document.getElementById('dispatchFormContainer').classList.add('hidden');
    document.getElementById('newDispatchBtn').style.display = 'block';
    document.getElementById('dispatchForm').reset();
}

async function loadLorries() {
    try {
        const lorries = await window.api.lorries.getAll();
        const select = document.getElementById('lorryId');

        select.innerHTML = '<option value="">-- Select Lorry --</option>' +
            lorries.map(lorry => `
                <option value="${lorry.id}">${lorry.registration_number} (Capacity: ${lorry.capacity})</option>
            `).join('');
    } catch (error) {
        console.error('Error loading lorries:', error);
    }
}

async function loadDrivers() {
    try {
        const drivers = await window.api.drivers.getAll();
        const select = document.getElementById('driverId');

        select.innerHTML = '<option value="">-- Select Driver --</option>' +
            drivers.map(driver => `
                <option value="${driver.id}">${driver.name} (${driver.lorry_number || 'No Lorry'})</option>
            `).join('');
    } catch (error) {
        console.error('Error loading drivers:', error);
    }
}

async function loadDispatches() {
    try {
        const dispatches = await window.api.dispatch.getAll();
        renderDispatches(dispatches);
    } catch (error) {
        console.error('Error loading dispatches:', error);
    }
}

function renderDispatches(dispatches) {
    const tbody = document.getElementById('dispatchTableBody');

    if (dispatches.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No dispatches found</td></tr>';
        return;
    }

    tbody.innerHTML = dispatches.map(dispatch => `
        <tr>
            <td>${dispatch.order_number || 'N/A'}</td>
            <td>${dispatch.customer_name || 'N/A'}</td>
            <td>${dispatch.lorry_number || 'N/A'}</td>
            <td>${dispatch.driver_name || 'N/A'}</td>
            <td>${dispatch.full_cylinders}</td>
            <td>${formatDate(dispatch.dispatch_date)}</td>
            <td>${getStatusBadge(dispatch.status)}</td>
        </tr>
    `).join('');
}

async function handleDispatchSubmit(e) {
    e.preventDefault();

    if (!currentUser) {
        showAlert('User not authenticated', 'error');
        return;
    }

    const dispatchData = {
        customerName: document.getElementById('customerName').value,
        lorryId: parseInt(document.getElementById('lorryId').value),
        driverId: parseInt(document.getElementById('driverId').value),
        fullCylinders: parseInt(document.getElementById('fullCylinders').value),
        userId: currentUser.id
    };

    try {
        const result = await window.api.dispatch.create(dispatchData);

        if (result.success) {
            showAlert(`Dispatch created successfully! Order: ${result.orderNumber}`, 'success');
            hideDispatchForm();
            await loadDispatches();
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        showAlert('Failed to create dispatch', 'error');
        console.error('Dispatch error:', error);
    }
}

init();
