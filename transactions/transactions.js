/* ==========================================================================
   SpendWise - Transactions Page Specific Logic (transactions.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize theme layout
    document.documentElement.setAttribute('data-theme', state.theme);
    setupThemeToggle();

    // 2. DOM Selectors
    const addForm = document.getElementById('add-transaction-form');
    const categorySelect = document.getElementById('trans-category');
    
    // Set default date input to today
    document.getElementById('trans-date').value = new Date().toISOString().split('T')[0];

    // Helper: Populates category dropdown dynamically based on Type selected
    function updateCategoryDropdown() {
        const type = document.querySelector('input[name="type"]:checked').value;
        categorySelect.innerHTML = '';
        CATEGORIES[type].forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            categorySelect.appendChild(opt);
        });
    }

    // Listen to radio toggles
    document.querySelectorAll('input[name="type"]').forEach(radio => {
        radio.addEventListener('change', updateCategoryDropdown);
    });
    
    // Populate categories initially
    updateCategoryDropdown();

    // Handle Transaction Form Submit
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const description = document.getElementById('trans-description').value.trim();
        const amount = parseFloat(document.getElementById('trans-amount').value);
        const date = document.getElementById('trans-date').value;
        const category = categorySelect.value;
        const type = document.querySelector('input[name="type"]:checked').value;

        const newTrans = {
            id: 't-' + Date.now(),
            description,
            amount,
            type,
            category,
            date
        };

        state.transactions.unshift(newTrans);
        saveState();

        // Reset inputs & update list
        addForm.reset();
        document.getElementById('trans-date').value = new Date().toISOString().split('T')[0];
        updateCategoryDropdown();
        
        renderFullTransactions();
    });

    // Handle filters and search inputs
    document.getElementById('search-input').addEventListener('input', renderFullTransactions);
    document.getElementById('filter-type').addEventListener('change', renderFullTransactions);
    document.getElementById('filter-category').addEventListener('change', renderFullTransactions);

    // Initial render
    renderFullTransactions();
});

// Render transaction rows dynamically
function renderFullTransactions() {
    const tableBody = document.getElementById('full-transactions-table-body');
    const emptyState = document.getElementById('empty-state');
    
    const search = document.getElementById('search-input').value.toLowerCase();
    const typeFilter = document.getElementById('filter-type').value;
    const categoryFilter = document.getElementById('filter-category').value;

    // Filter transaction list
    const filtered = state.transactions.filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(search);
        const matchesType = typeFilter === 'all' || t.type === typeFilter;
        const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
        return matchesSearch && matchesType && matchesCategory;
    });

    // Clear list
    tableBody.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    emptyState.classList.add('hidden');

    filtered.forEach(t => {
        const isExpense = t.type === 'expense';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600;">${escapeHTML(t.description)}</td>
            <td>${t.category}</td>
            <td>${t.date}</td>
            <td class="${isExpense ? 'text-danger' : 'text-success'}">
                ${isExpense ? '-' : '+'}$${t.amount.toFixed(2)}
            </td>
            <td>
                <button class="delete-btn" data-id="${t.id}" title="Delete">
                    <i data-lucide="trash-2" style="width:16px;height:16px;"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    // Delete Event Listeners
    tableBody.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            if (confirm('Delete this transaction?')) {
                state.transactions = state.transactions.filter(t => t.id !== id);
                saveState();
                renderFullTransactions();
            }
        });
    });

    if (window.lucide) lucide.createIcons();
}
