# Study Guide - How to Build SpendWise

This study guide explains the essential web technologies and coding concepts needed to build the **SpendWise** personal finance tracker, with a focused walkthrough on how transactions (income/expenses) are captured, stored in `localStorage`, and updated across pages.

---

## 1. What You Need to Study

To build or understand a project like this from scratch, you need to learn these concepts:

### A. HTML5 Structure & Semantic Tags
- **Forms**: Learn how `<form>`, `<input>`, `<select>`, and `<button>` work together to capture user inputs.
- **Data Attributes**: Learn about `data-*` attributes (like `data-theme="dark"` on the `<html>` tag) which allow you to store styling state on elements.
- **CDN Loading**: Learn how script files (like Chart.js and Lucide Icons) are loaded via `<script src="...">` tags from external servers.

### B. CSS3 Layout & Design Systems
- **CSS Variables (Custom Properties)**: Variables (e.g. `--bg-primary: #0b0e14`) let you define values once and toggle color schemes (Dark/Light mode) easily by redefining them under `html[data-theme="light"]`.
- **Flexbox**: Used for 1D alignments (like sidebar items, headers, or row alignment).
- **CSS Grid**: Used for 2D multi-column layouts (like the Dashboard summaries grid, split forms, and tables).
- **Responsive Media Queries**: `@media (max-width: 768px)` blocks adjust sizes and hide text labels for mobile displays.

### C. JavaScript (Vanilla ES6)
- **DOM Queries & Manipulation**:
  - `document.getElementById()` and `document.querySelector()` to select elements.
  - `element.textContent` and `element.innerHTML` to change what is written on the page.
- **Event Listeners**:
  - `DOMContentLoaded`: Runs your code only after the page elements are loaded.
  - `submit`: Detects form submission.
  - `click`: Detects button clicks (like deletes or theme toggles).
  - `input` / `change`: Listens to keyboard searches and dropdown selections.
- **State Management & Persistence**:
  - **Local Storage**: `localStorage.setItem(key, value)` and `localStorage.getItem(key)` save and retrieve string data across browser reloads.
  - **JSON Serialization**: Since `localStorage` only stores strings, we use `JSON.stringify()` to convert JS objects to strings, and `JSON.parse()` to convert strings back into JS objects.
- **Array Processing**:
  - `.push()` / `.unshift()`: Adding new transactions.
  - `.filter()`: Searching items or deleting a transaction by ID.
  - `.forEach()`: Looping through items to print table rows.
  - `.reduce()` or loops: Summing up totals.

---

## 2. Technical Breakdown: Entering and Saving Income & Expenses

Here is the exact step-by-step explanation of how SpendWise accepts, saves, and updates transactions.

### Step 1: The HTML Form (`transactions.html`)
The user inputs data using HTML input controls. Note the `required` attributes to prevent empty entries:
```html
<form id="add-transaction-form">
    <!-- Radio selection for Type -->
    <input type="radio" name="type" value="expense" checked> Expense
    <input type="radio" name="type" value="income"> Income

    <!-- Description & Amount Inputs -->
    <input type="text" id="trans-description" placeholder="e.g. Groceries" required>
    <input type="number" id="trans-amount" step="0.01" min="0.01" required>

    <!-- Category Selector -->
    <select id="trans-category" required>
        <!-- Populated dynamically via JS options -->
    </select>
    
    <button type="submit">Add Transaction</button>
</form>
```

### Step 2: The Submit Listener & Input Capture (`transactions.js`)
When the form is submitted, we intercept the event, read the input fields, and structure the data:
```javascript
const addForm = document.getElementById('add-transaction-form');

addForm.addEventListener('submit', (event) => {
    // 1. Prevent the browser from refreshing the page
    event.preventDefault();

    // 2. Extract values from DOM inputs
    const description = document.getElementById('trans-description').value.trim();
    const amount = parseFloat(document.getElementById('trans-amount').value);
    const date = document.getElementById('trans-date').value;
    const category = document.getElementById('trans-category').value;
    const type = document.querySelector('input[name="type"]:checked').value;

    // 3. Construct a standard Transaction Object
    const newTransaction = {
        id: 't-' + Date.now(), // Unique ID using current timestamp
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Proceed to save...
});
```

### Step 3: Modifying State & Saving to LocalStorage (`shared.js`)
We add the new transaction object to the beginning of our `state.transactions` array and persist the update:
```javascript
// Add to beginning of array
state.transactions.unshift(newTransaction);

// Save function inside shared.js
function saveState() {
    // Convert array of objects to a string and store it
    localStorage.setItem('spendwise_transactions', JSON.stringify(state.transactions));
}
```

### Step 4: Redrawing the Table Elements (`transactions.js`)
Once saved, the script clears the old table rows and rebuilds the rows using the updated array:
```javascript
function renderFullTransactions() {
    const tableBody = document.getElementById('full-transactions-table-body');
    tableBody.innerHTML = ''; // Clear old items

    state.transactions.forEach(t => {
        const isExpense = t.type === 'expense';
        const tr = document.createElement('tr');
        
        // Build the row elements dynamically
        tr.innerHTML = `
            <td>${escapeHTML(t.description)}</td>
            <td>${t.category}</td>
            <td>${t.date}</td>
            <td class="${isExpense ? 'text-danger' : 'text-success'}">
                ${isExpense ? '-' : '+'}$${t.amount.toFixed(2)}
            </td>
            <td>
                <button class="delete-btn" data-id="${t.id}">Delete</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}
```

### Step 5: Loading the Totals on the Dashboard (`index.js`)
When you reload or open the Dashboard (`index.html`), the script loads `state.transactions` from `localStorage` and computes the sums for the KPI cards:
```javascript
function renderSummaries() {
    let incomeSum = 0;
    let expenseSum = 0;
    
    // Sum numbers
    state.transactions.forEach(t => {
        if (t.type === 'income') {
            incomeSum += t.amount;
        } else {
            expenseSum += t.amount;
        }
    });

    // Write text values to HTML elements
    document.getElementById('total-balance').textContent = (incomeSum - expenseSum).toFixed(2);
    document.getElementById('total-income').textContent = incomeSum.toFixed(2);
    document.getElementById('total-expenses').textContent = expenseSum.toFixed(2);
}
```
