/* ==========================================================================
   SpendWise - Budgets Page Specific Logic (budgets.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize theme layout
    document.documentElement.setAttribute('data-theme', state.theme);
    setupThemeToggle();

    // 2. Budget Edit Form Handler
    const budgetForm = document.getElementById('budget-settings-form-main');
    budgetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const category = document.getElementById('budget-category-select').value;
        const limit = parseFloat(document.getElementById('budget-limit-input').value);

        state.budgets[category] = limit;
        saveState();

        budgetForm.reset();
        renderDetailedBudgets();
    });

    // 3. Initial Render
    renderDetailedBudgets();
});

// Render detailed budget lists with calculations
function renderDetailedBudgets() {
    const budgetsContainer = document.getElementById('detailed-budgets-list');
    budgetsContainer.innerHTML = '';

    const monthlySpend = getExpensesByCategoryCurrentMonth();

    Object.keys(state.budgets).forEach(cat => {
        const limit = state.budgets[cat];
        const spent = monthlySpend[cat] || 0;
        const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
        const remaining = Math.max(limit - spent, 0);

        let fillClass = '';
        let badgeText = 'On Track';
        let badgeClass = 'on-track';

        if (percentage >= 100) {
            fillClass = 'danger';
            badgeText = 'Exceeded';
            badgeClass = 'exceeded';
        } else if (percentage >= 80) {
            fillClass = 'warning';
            badgeText = 'Warning';
            badgeClass = 'warning';
        }

        const item = document.createElement('div');
        item.className = 'budget-item-card';
        item.innerHTML = `
            <div class="budget-meta">
                <span class="budget-category-title">${cat}</span>
                <span class="budget-totals-label">
                    Spent: <span class="budget-limit-val">$${spent.toFixed(2)}</span> / $${limit}
                </span>
            </div>
            <div class="progress-container">
                <div class="progress-track">
                    <div class="progress-bar-fill ${fillClass}" style="width: ${percentage}%"></div>
                </div>
            </div>
            <div class="budget-card-footer">
                <span class="remaining-label">Remaining: <span class="remaining-amount">$${remaining.toFixed(2)}</span></span>
                <span class="status-badge ${badgeClass}">${badgeText}</span>
            </div>
        `;
        budgetsContainer.appendChild(item);
    });
}
