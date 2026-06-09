/* ==========================================================================
   SpendWise - Shared Utilities & Global State Manager (shared.js)
   ========================================================================== */

// --- Default Sample Data ---
const DEFAULT_TRANSACTIONS = [
    { id: 't-1', description: 'Monthly Job Salary', amount: 4200, type: 'income', category: 'Salary', date: getRelativeDate(0) },
    { id: 't-2', description: 'Freelance Design gig', amount: 800, type: 'income', category: 'Investment', date: getRelativeDate(-2) },
    { id: 't-3', description: 'Weekly Whole Foods Groceries', amount: 154.20, type: 'expense', category: 'Food', date: getRelativeDate(-1) },
    { id: 't-4', description: 'Rent Payment', amount: 1100, type: 'expense', category: 'Housing', date: getRelativeDate(-8) },
    { id: 't-5', description: 'Electric Power Bill', amount: 85.00, type: 'expense', category: 'Utilities', date: getRelativeDate(-4) },
    { id: 't-6', description: 'Cab Ride', amount: 25.50, type: 'expense', category: 'Transportation', date: getRelativeDate(-3) },
    { id: 't-7', description: 'Cinema tickets', amount: 35.00, type: 'expense', category: 'Entertainment', date: getRelativeDate(-6) },
    { id: 't-8', description: 'Jacket from Mall', amount: 120.00, type: 'expense', category: 'Shopping', date: getRelativeDate(-5) },
    { id: 't-9', description: 'Previous Month Salary', amount: 4200, type: 'income', category: 'Salary', date: getRelativeDate(-30) },
    { id: 't-10', description: 'Previous Month Rent', amount: 1100, type: 'expense', category: 'Housing', date: getRelativeDate(-30) },
    { id: 't-11', description: 'Groceries Store', amount: 200, type: 'expense', category: 'Food', date: getRelativeDate(-25) }
];

const DEFAULT_BUDGETS = {
    'Food': 400,
    'Housing': 1100,
    'Utilities': 150,
    'Transportation': 150,
    'Entertainment': 200,
    'Shopping': 250,
    'Others': 100
};

const CATEGORIES = {
    income: ['Salary', 'Investment', 'Others'],
    expense: ['Food', 'Housing', 'Utilities', 'Transportation', 'Entertainment', 'Shopping', 'Others']
};

// --- Shared State Object ---
let state = {
    transactions: JSON.parse(localStorage.getItem('spendwise_transactions')) || DEFAULT_TRANSACTIONS,
    budgets: JSON.parse(localStorage.getItem('spendwise_budgets')) || DEFAULT_BUDGETS,
    theme: localStorage.getItem('spendwise_theme') || 'dark'
};

// --- Sync State with LocalStorage ---
function saveState() {
    localStorage.setItem('spendwise_transactions', JSON.stringify(state.transactions));
    localStorage.setItem('spendwise_budgets', JSON.stringify(state.budgets));
}

// --- Theme Switcher Sync ---
function setupThemeToggle(onThemeChangeCallback) {
    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', state.theme);
            localStorage.setItem('spendwise_theme', state.theme);
            if (onThemeChangeCallback) {
                onThemeChangeCallback();
            }
        });
    }
}

// --- Common Calculation Utilities ---

// Current month expense totals by category
function getExpensesByCategoryCurrentMonth() {
    const result = {
        'Food': 0, 'Housing': 0, 'Utilities': 0, 'Transportation': 0,
        'Entertainment': 0, 'Shopping': 0, 'Others': 0
    };
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    state.transactions.forEach(t => {
        if (t.type === 'expense') {
            const tDate = new Date(t.date);
            if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
                if (result[t.category] !== undefined) {
                    result[t.category] += t.amount;
                } else {
                    result['Others'] += t.amount;
                }
            }
        }
    });
    
    return result;
}

// Helper: Generates a date string relative to today
function getRelativeDate(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().split('T')[0];
}

// Helper: Escape HTML string
function escapeHTML(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
