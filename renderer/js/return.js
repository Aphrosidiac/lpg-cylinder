// Return page logic

let activeDispatches = [];

async function init() {
    await loadActiveDispatches();
    await loadReturns();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('newReturnBtn').addEventListener('click', showReturnForm);
    document.getElementById('cancelFormBtn').addEventListener('click', hideReturnForm);
    document.getElementById('returnForm').addEventListener('submit', handleReturnSubmit);
    document.getElementById('dispatchId').addEventListener('change', handleDispatchSelection);
    document.getElementById('fullReturned').addEventListener('input', updateTotalReturned);
    document.getElementById('emptyReturned').addEventListener('input', updateTotalReturned);
}

function showReturnForm() {
    document.getElementById('returnFormContainer').classList.remove('hidden');
    document.getElementById('newReturnBtn').style.display = 'none';
}

function hideReturnForm() {
    document.getElementById('returnFormContainer').classList.add('hidden');
    document.getElementById('newReturnBtn').style.display = 'block';
    document.getElementById('returnForm').reset();
    document.getElementById('dispatchInfo').classList.add('hidden');
}

async function loadActiveDispatches() {
    try {
        activeDispatches = await window.api.dispatch.getActive();
        const select = document.getElementById('dispatchId');

        select.innerHTML = '<option value="">-- Select Active Dispatch --</option>' +
            activeDispatches.map(dispatch => `
                <option value="${dispatch.id}">
                    ${dispatch.order_number} - ${dispatch.lorry_number} - ${dispatch.driver_name} (${dispatch.full_cylinders} cylinders)
                </option>
            `).join('');
    } catch (error) {
        console.error('Error loading dispatches:', error);
    }
}

async function loadReturns() {
    try {
        const returns = await window.api.return.getAll();
        renderReturns(returns);
    } catch (error) {
        console.error('Error loading returns:', error);
    }
}

function renderReturns(returns) {
    const tbody = document.getElementById('returnTableBody');

    if (returns.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No returns found</td></tr>';
        return;
    }

    tbody.innerHTML = returns.map(ret => {
        const discrepancyClass = ret.discrepancy === 0 ? '' : (ret.discrepancy < 0 ? 'style="color: #ef4444; font-weight: bold;"' : 'style="color: #f59e0b; font-weight: bold;"');
        const discrepancyText = ret.discrepancy === 0 ? '0' : (ret.discrepancy < 0 ? `${ret.discrepancy} (Missing)` : `+${ret.discrepancy} (Excess)`);

        return `
            <tr>
                <td>${ret.order_number || 'N/A'}</td>
                <td>${ret.lorry_number || 'N/A'}</td>
                <td>${ret.driver_name || 'N/A'}</td>
                <td>${ret.full_cylinders || 0}</td>
                <td>${ret.full_returned}</td>
                <td>${ret.empty_returned}</td>
                <td>${ret.total_returned}</td>
                <td ${discrepancyClass}>${discrepancyText}</td>
                <td>${formatDate(ret.return_date)}</td>
            </tr>
        `;
    }).join('');
}

function handleDispatchSelection(e) {
    const dispatchId = parseInt(e.target.value);

    if (!dispatchId) {
        document.getElementById('dispatchInfo').classList.add('hidden');
        return;
    }

    const dispatch = activeDispatches.find(d => d.id === dispatchId);
    if (dispatch) {
        document.getElementById('infoOrderNumber').textContent = dispatch.order_number;
        document.getElementById('infoDispatched').textContent = dispatch.full_cylinders;
        document.getElementById('infoLorry').textContent = dispatch.lorry_number;
        document.getElementById('infoDriver').textContent = dispatch.driver_name;
        document.getElementById('dispatchInfo').classList.remove('hidden');
    }
}

function updateTotalReturned() {
    const fullReturned = parseInt(document.getElementById('fullReturned').value) || 0;
    const emptyReturned = parseInt(document.getElementById('emptyReturned').value) || 0;
    document.getElementById('totalReturned').textContent = fullReturned + emptyReturned;
}

async function handleReturnSubmit(e) {
    e.preventDefault();

    if (!currentUser) {
        showAlert('User not authenticated', 'error');
        return;
    }

    const returnData = {
        dispatchId: parseInt(document.getElementById('dispatchId').value),
        fullReturned: parseInt(document.getElementById('fullReturned').value) || 0,
        emptyReturned: parseInt(document.getElementById('emptyReturned').value) || 0,
        notes: document.getElementById('notes').value,
        userId: currentUser.id
    };

    try {
        const result = await window.api.return.create(returnData);

        if (result.success) {
            showAlert(result.message, result.discrepancy === 0 ? 'success' : 'warning');
            hideReturnForm();
            await loadActiveDispatches();
            await loadReturns();
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        showAlert('Failed to record return', 'error');
        console.error('Return error:', error);
    }
}

init();
