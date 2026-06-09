/* ==========================================================================
   SpendWise - Dashboard Specific Logic (index.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize theme layout
    document.documentElement.setAttribute('data-theme', state.theme);
    
    // 2. Setup theme toggle with a chart redraw callback
    setupThemeToggle(() => {
        renderCharts();
    });

    // 3. Render Dashboard Components
    renderSummaries();
    renderRecentActivity();
    renderBudgetPreviews();
    renderCharts();

    // 4. Initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }
});

// Calculate and render financial KPI cards
function renderSummaries() {
    let incomeSum = 0;
    let expenseSum = 0;
    
    state.transactions.forEach(t => {
        if (t.type === 'income') incomeSum += t.amount;
        else expenseSum += t.amount;
    });

    document.getElementById('total-balance').textContent = (incomeSum - expenseSum).toFixed(2);
    document.getElementById('total-income').textContent = incomeSum.toFixed(2);
    document.getElementById('total-expenses').textContent = expenseSum.toFixed(2);
}

// Render recent 5 transactions list preview
function renderRecentActivity() {
    const listContainer = document.getElementById('recent-transactions-list');
    listContainer.innerHTML = '';
    
    if (state.transactions.length === 0) {
        listContainer.innerHTML = `<p class="subtitle" style="text-align:center; padding: 1rem 0;">No activities yet.</p>`;
        return;
    }

    state.transactions.slice(0, 5).forEach(t => {
        const isExpense = t.type === 'expense';
        const row = document.createElement('div');
        row.className = 'activity-row';
        row.innerHTML = `
            <div>
                <span class="activity-desc">${escapeHTML(t.description)}</span>
                <span class="activity-date">${t.date}</span>
            </div>
            <div>
                <span class="${isExpense ? 'text-danger' : 'text-success'}">
                    ${isExpense ? '-' : '+'}$${t.amount.toFixed(2)}
                </span>
                <span class="activity-cat" style="display:block; text-align:right;">${t.category}</span>
            </div>
        `;
        listContainer.appendChild(row);
    });
}

// Render budget limits progress preview (top 4 budgets)
function renderBudgetPreviews() {
    const budgetsContainer = document.getElementById('budgets-summary-list');
    budgetsContainer.innerHTML = '';
    
    const monthlySpend = getExpensesByCategoryCurrentMonth();
    
    Object.keys(state.budgets).slice(0, 4).forEach(cat => {
        const limit = state.budgets[cat];
        const spent = monthlySpend[cat] || 0;
        const percentage = Math.min((spent / limit) * 100, 100);
        
        let fillClass = '';
        if (percentage >= 100) fillClass = 'danger';
        else if (percentage >= 80) fillClass = 'warning';

        const row = document.createElement('div');
        row.className = 'budget-row';
        row.innerHTML = `
            <div class="budget-info">
                <span>${cat}</span>
                <span class="budget-spent">$${spent.toFixed(0)} <span class="budget-spent" style="color:#6b7280;">/ $${limit}</span></span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill ${fillClass}" style="width: ${percentage}%"></div>
            </div>
        `;
        budgetsContainer.appendChild(row);
    });
}

// --- Chart Setup & Aggregations ---
let cashFlowChart = null;
let categoryChart = null;

// Get income/expense totals for last 6 months
function getLast6MonthsData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        result.push({
            label: `${months[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`,
            month: d.getMonth(),
            year: d.getFullYear(),
            income: 0,
            expense: 0
        });
    }

    state.transactions.forEach(t => {
        const tDate = new Date(t.date);
        const bucket = result.find(b => b.month === tDate.getMonth() && b.year === tDate.getFullYear());
        if (bucket) {
            if (t.type === 'income') bucket.income += t.amount;
            else bucket.expense += t.amount;
        }
    });

    return result;
}

function renderCharts() {
    const isDark = state.theme === 'dark';
    const textColor = isDark ? '#9ca3af' : '#64748b';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.05)';

    // 1. Cash Flow Trend
    const cashFlowCtx = document.getElementById('cashFlowChart');
    if (cashFlowCtx) {
        if (cashFlowChart) cashFlowChart.destroy();
        
        const chartData = getLast6MonthsData();
        cashFlowChart = new Chart(cashFlowCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: chartData.map(d => d.label),
                datasets: [
                    {
                        label: 'Income',
                        data: chartData.map(d => d.income),
                        backgroundColor: 'rgba(16, 185, 129, 0.75)',
                        borderColor: '#10b981',
                        borderWidth: 1,
                        borderRadius: 4
                    },
                    {
                        label: 'Expenses',
                        data: chartData.map(d => d.expense),
                        backgroundColor: 'rgba(239, 68, 68, 0.75)',
                        borderColor: '#ef4444',
                        borderWidth: 1,
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: textColor, font: { family: 'Outfit', weight: 600 } } }
                },
                scales: {
                    x: { ticks: { color: textColor }, grid: { display: false } },
                    y: { ticks: { color: textColor }, grid: { color: gridColor } }
                }
            }
        });
    }

    // 2. Expenses Category Breakdown
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        if (categoryChart) categoryChart.destroy();

        const currentMonthSpend = getExpensesByCategoryCurrentMonth();
        const activeCategories = Object.keys(currentMonthSpend).filter(cat => currentMonthSpend[cat] > 0);
        const amounts = activeCategories.map(cat => currentMonthSpend[cat]);

        const colors = {
            'Food': '#f59e0b', 'Housing': '#3b82f6', 'Utilities': '#10b981',
            'Transportation': '#6366f1', 'Entertainment': '#ec4899',
            'Shopping': '#8b5cf6', 'Others': '#6b7280'
        };

        if (activeCategories.length === 0) {
            categoryChart = new Chart(categoryCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: ['No Data'],
                    datasets: [{ data: [1], backgroundColor: ['rgba(128,128,128,0.1)'], borderWidth: 0 }]
                },
                options: { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false } } }
            });
        } else {
            categoryChart = new Chart(categoryCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: activeCategories,
                    datasets: [{
                        data: amounts,
                        backgroundColor: activeCategories.map(cat => colors[cat] + 'b0'),
                        borderColor: activeCategories.map(cat => colors[cat]),
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12, font: { family: 'Outfit' } } }
                    }
                }
            });
        }
    }
}
