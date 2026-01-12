// Dashboard page logic

let stockPieChart, fullEmptyChart, trendChart;

async function loadDashboard() {
    try {
        // Load statistics
        const stats = await window.api.stock.getStatistics();
        updateStatCards(stats.current);

        // Load discrepancies count
        const discrepancies = await window.api.discrepancies.getUnresolved();
        document.getElementById('discrepancies').textContent = discrepancies.length;

        // Load and render charts
        renderCharts(stats);

        // Load recent dispatches
        const dispatches = await window.api.dispatch.getAll();
        renderRecentDispatches(dispatches.slice(0, 10));

    } catch (error) {
        console.error('Dashboard load error:', error);
        showAlert('Failed to load dashboard data', 'error');
    }
}

function updateStatCards(stock) {
    document.getElementById('totalCylinders').textContent = stock.total || 0;
    document.getElementById('inStore').textContent = stock.in_store || 0;
    document.getElementById('onTruck').textContent = stock.on_truck || 0;

    const fullCount = (stock.in_store_full || 0) + (stock.on_truck_full || 0);
    const emptyCount = (stock.in_store_empty || 0) + (stock.on_truck_empty || 0);

    document.getElementById('fullCylinders').textContent = fullCount;
    document.getElementById('emptyCylinders').textContent = emptyCount;
}

function renderCharts(stats) {
    const stock = stats.current;

    // Stock Distribution Pie Chart
    const pieCtx = document.getElementById('stockPieChart').getContext('2d');
    if (stockPieChart) stockPieChart.destroy();

    stockPieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['In Store', 'On Truck'],
            datasets: [{
                data: [stock.in_store || 0, stock.on_truck || 0],
                backgroundColor: ['#10b981', '#f59e0b']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Full vs Empty Bar Chart
    const barCtx = document.getElementById('fullEmptyChart').getContext('2d');
    if (fullEmptyChart) fullEmptyChart.destroy();

    fullEmptyChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['In Store', 'On Truck'],
            datasets: [
                {
                    label: 'Full',
                    data: [stock.in_store_full || 0, stock.on_truck_full || 0],
                    backgroundColor: '#2563eb'
                },
                {
                    label: 'Empty',
                    data: [stock.in_store_empty || 0, stock.on_truck_empty || 0],
                    backgroundColor: '#64748b'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // 7-Day Trend Line Chart
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    if (trendChart) trendChart.destroy();

    const trend = stats.trend || [];
    const dates = trend.map(t => formatDateOnly(t.snapshot_date));
    const inStoreData = trend.map(t => t.in_store_full + t.in_store_empty);
    const onTruckData = trend.map(t => t.on_truck);

    trendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'In Store',
                    data: inStoreData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'On Truck',
                    data: onTruckData,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderRecentDispatches(dispatches) {
    const tbody = document.getElementById('recentDispatchesBody');

    if (dispatches.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No dispatches found</td></tr>';
        return;
    }

    tbody.innerHTML = dispatches.map(dispatch => `
        <tr>
            <td>${dispatch.order_number || 'N/A'}</td>
            <td>${dispatch.lorry_number || 'N/A'}</td>
            <td>${dispatch.driver_name || 'N/A'}</td>
            <td>${dispatch.full_cylinders}</td>
            <td>${formatDate(dispatch.dispatch_date)}</td>
            <td>${getStatusBadge(dispatch.status)}</td>
        </tr>
    `).join('');
}

// Setup refresh button
document.getElementById('refreshBtn')?.addEventListener('click', loadDashboard);

// Load dashboard on page load
loadDashboard();
