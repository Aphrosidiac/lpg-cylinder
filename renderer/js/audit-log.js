// Audit Log page logic

let allLogs = [];

async function init() {
    await loadAuditLogs();
    setupEventListeners();
}

function setupEventListeners() {
    document.getElementById('refreshBtn').addEventListener('click', loadAuditLogs);
    document.getElementById('actionFilter').addEventListener('change', filterLogs);
}

async function loadAuditLogs() {
    try {
        allLogs = await window.api.audit.getAll(200);
        renderAuditLogs(allLogs);
    } catch (error) {
        console.error('Error loading audit logs:', error);
    }
}

function renderAuditLogs(logs) {
    const tbody = document.getElementById('auditLogTableBody');

    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No audit logs found</td></tr>';
        return;
    }

    tbody.innerHTML = logs.map(log => `
        <tr>
            <td>${formatDate(log.timestamp)}</td>
            <td>${log.user_name || 'System'}</td>
            <td><span class="badge">${log.action}</span></td>
            <td>${log.entity_type || 'N/A'}</td>
            <td>${log.details || ''}</td>
        </tr>
    `).join('');
}

function filterLogs() {
    const actionFilter = document.getElementById('actionFilter').value;

    if (!actionFilter) {
        renderAuditLogs(allLogs);
        return;
    }

    const filtered = allLogs.filter(log => log.action === actionFilter);
    renderAuditLogs(filtered);
}

init();
