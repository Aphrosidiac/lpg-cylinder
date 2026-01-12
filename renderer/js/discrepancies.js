// Discrepancies page logic

async function init() {
    await loadDiscrepancies();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('refreshBtn').addEventListener('click', loadDiscrepancies);
}

async function loadDiscrepancies() {
    try {
        const discrepancies = await window.api.discrepancies.getAll();
        updateStats(discrepancies);
        renderDiscrepancies(discrepancies);
    } catch (error) {
        console.error('Error loading discrepancies:', error);
    }
}

function updateStats(discrepancies) {
    const unresolved = discrepancies.filter(d => d.status === 'Unresolved');
    const resolved = discrepancies.filter(d => d.status === 'Resolved');
    const totalMissing = discrepancies.reduce((sum, d) => sum + (d.missing_count || 0), 0);

    document.getElementById('unresolvedCount').textContent = unresolved.length;
    document.getElementById('resolvedCount').textContent = resolved.length;
    document.getElementById('missingCylinders').textContent = totalMissing;
}

function renderDiscrepancies(discrepancies) {
    const tbody = document.getElementById('discrepanciesTableBody');

    if (discrepancies.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No discrepancies found</td></tr>';
        return;
    }

    tbody.innerHTML = discrepancies.map(disc => `
        <tr>
            <td>${disc.order_number || 'N/A'}</td>
            <td>${disc.lorry_number || 'N/A'}</td>
            <td>${disc.driver_name || 'N/A'}</td>
            <td><span class="badge">${disc.discrepancy_type}</span></td>
            <td>${disc.expected_count}</td>
            <td>${disc.actual_count}</td>
            <td style="font-weight: bold; color: #ef4444;">${disc.missing_count}</td>
            <td>${getStatusBadge(disc.status)}</td>
            <td>${formatDate(disc.detected_at)}</td>
        </tr>
    `).join('');
}

init();
