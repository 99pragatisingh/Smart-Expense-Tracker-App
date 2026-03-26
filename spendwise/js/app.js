/**
 * app.js
 * ─────────────────────────────────────────────────────────
 * Main application controller.
 * Orchestrates UI state, form handling, and rendering.
 *
 * Depends on:  data.js  |  chart.js  |  ocr.js  |  export.js
 */

'use strict';

/* ── App state ─────────────────────────────────────────── */
let currentMonth = new Date();    // governs which month is displayed
let currentType  = 'expense';     // 'expense' | 'income'

/* ── Bootstrap ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Set today's date as default in the form
  document.getElementById('dateInput').value =
    new Date().toISOString().split('T')[0];

  initOCR();        // wire up drag-and-drop in ocr.js
  renderAll();      // initial paint
});

/* ── Master render ─────────────────────────────────────── */
function renderAll() {
  updateMonthLabel();
  updateStats();
  populateCatFilter();
  renderList();
  renderChart();
  renderBudget();
}

/* ── Month navigation ──────────────────────────────────── */
function changeMonth(delta) {
  currentMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + delta,
    1
  );
  renderAll();
}

function updateMonthLabel() {
  document.getElementById('monthLabel').textContent =
    currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

/* ── Stats strip ───────────────────────────────────────── */
function updateStats() {
  const data   = dbGetMonth(currentMonth);
  const spent  = data.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = data.filter(t => t.type === 'income' ).reduce((s, t) => s + t.amount, 0);

  document.getElementById('totalSpent' ).textContent = formatINR(spent);
  document.getElementById('totalIncome').textContent = formatINR(income);
  document.getElementById('balance'    ).textContent = formatINR(income - spent);
  document.getElementById('txCount'    ).textContent = data.length;
}

/* ── Category filter dropdown ──────────────────────────── */
function populateCatFilter() {
  const sel     = document.getElementById('filterCat');
  const current = sel.value;

  sel.innerHTML = '<option value="">All Categories</option>';

  Object.keys(CAT_EMOJI).forEach(cat => {
    const opt = document.createElement('option');
    opt.value       = cat;
    opt.textContent = CAT_EMOJI[cat] + ' ' + cat;
    if (cat === current) opt.selected = true;
    sel.appendChild(opt);
  });
}

/* ── Transaction list ──────────────────────────────────── */
function renderList() {
  const el     = document.getElementById('expenseList');
  const search = document.getElementById('searchInput').value.toLowerCase();
  const cat    = document.getElementById('filterCat').value;

  let data = dbGetMonth(currentMonth)
    .filter(t => {
      if (cat && t.category !== cat) return false;
      if (search &&
          !t.desc.toLowerCase().includes(search) &&
          !t.category.toLowerCase().includes(search)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!data.length) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🧾</div>
        No transactions found
      </div>`;
    return;
  }

  el.innerHTML = data.map(t => `
    <div class="expense-item">
      <div class="expense-cat-dot"
           style="background:${CAT_COLORS[t.category]}22;
                  color:${CAT_COLORS[t.category]}">
        ${CAT_EMOJI[t.category]}
      </div>
      <div class="expense-info">
        <div class="expense-name">${escapeHTML(t.desc || t.category)}</div>
        <div class="expense-meta">
          ${formatDate(t.date)} · ${t.payment} · ${t.category}
        </div>
      </div>
      <div class="expense-amount ${t.type === 'income' ? 'income' : ''}">
        ${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString('en-IN')}
      </div>
      <button class="expense-del"
              onclick="deleteItem('${t.id}')"
              title="Delete transaction">✕</button>
    </div>
  `).join('');
}

/* ── Category breakdown / progress bars ────────────────── */
function renderBudget() {
  const el   = document.getElementById('budgetSection');
  const data = dbGetMonth(currentMonth).filter(t => t.type === 'expense');

  const cats  = data.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  const total = Object.values(cats).reduce((s, v) => s + v, 0);

  if (!total) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📊</div>
        No expenses yet
      </div>`;
    return;
  }

  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);

  el.innerHTML = sorted.map(([cat, amt]) => {
    const pct = Math.round((amt / total) * 100);
    return `
      <div class="budget-item">
        <div class="budget-row">
          <span class="budget-cat">${CAT_EMOJI[cat]} ${cat}</span>
          <span class="budget-pct">₹${amt.toLocaleString('en-IN')} · ${pct}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill"
               style="width:${pct}%; background:${CAT_COLORS[cat]};"></div>
        </div>
      </div>`;
  }).join('');
}

/* ── Form: type toggle ─────────────────────────────────── */
function setType(type, el) {
  currentType = type;
  document.getElementById('typeExpense').classList.toggle('active', type === 'expense');
  document.getElementById('typeIncome' ).classList.toggle('active', type === 'income');
}

/* ── Form: add transaction ─────────────────────────────── */
function addTransaction() {
  const amt  = parseFloat(document.getElementById('amtInput').value);
  const desc = document.getElementById('descInput').value.trim();
  const date = document.getElementById('dateInput').value;
  const cat  = document.getElementById('catInput').value;
  const pay  = document.getElementById('payInput').value;

  // Validation
  if (!amt || amt <= 0) { toast('Please enter a valid amount', 'error'); return; }
  if (!date)            { toast('Please select a date',        'error'); return; }

  dbInsert({
    type:     currentType,
    amount:   amt,
    desc:     desc || cat,
    date,
    category: cat,
    payment:  pay,
  });

  // Reset form
  document.getElementById('amtInput').value  = '';
  document.getElementById('descInput').value = '';
  clearOCRResult();

  renderAll();
  toast(`${currentType === 'expense' ? 'Expense' : 'Income'} added successfully!`);
}

/* ── Delete ────────────────────────────────────────────── */
function deleteItem(id) {
  dbDelete(id);
  renderAll();
  toast('Transaction removed', 'warn');
}

/* ── Clear all ─────────────────────────────────────────── */
function clearAll() {
  if (!confirm('Delete all transactions? This cannot be undone.')) return;
  dbClear();
  renderAll();
  toast('All data cleared');
}

/* ── Toast notifications ───────────────────────────────── */
function toast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const el        = document.createElement('div');

  el.className = 'toast';
  el.style.borderLeftColor =
    type === 'error' ? '#f06090' :
    type === 'warn'  ? '#60c0f0' :
    '#f0c060';
  el.textContent = msg;

  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ── Utility ───────────────────────────────────────────── */
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
