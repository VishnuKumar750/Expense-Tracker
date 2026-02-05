// ==================== CONSTANTS ====================
const EXPENSE_CATEGORIES = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills & Utilities', 'Healthcare', 'Education', 'Groceries', 'Rent/Mortgage', 'Insurance', 'Travel', 'Subscriptions', 'Gifts & Donations', 'Personal Care', 'Fitness', 'Other Expenses'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business Income', 'Investments', 'Rental Income', 'Gift Received', 'Refunds', 'Bonus', 'Side Hustle', 'Dividends', 'Interest', 'Other Income'];

// ==================== CHART.JS INSTANCES ====================
let barChartInstance = null;
let pieChartInstance = null;

// ==================== UTILITIES ====================
const getTransactions = () => JSON.parse(localStorage.getItem("transactions") || "[]");
const saveTransactions = (data) => localStorage.setItem("transactions", JSON.stringify(data));

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

// ==================== MODAL & TABS ====================
const modal = document.getElementById("transactionModal");

const openModal = () => modal.classList.add("show");
const closeModal = () => {
  modal.classList.remove("show");
  document.getElementById('amount').value = '';
  document.getElementById('note').value = '';
};

window.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.querySelectorAll(".transaction-tabs .tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".tab.active")?.classList.remove("active");
    btn.classList.add("active");
    populateCategories(btn.dataset.type);
  });
});

const populateCategories = (type) => {
  const select = document.getElementById('category');
  select.innerHTML = '';
  const list = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  list.forEach(item => {
    const option = new Option(item, item);
    select.add(option);
  });
};

// Initial load
populateCategories('expense');

// ==================== SAVE TRANSACTION ====================
const saveTransaction = () => {
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;
  const note = document.getElementById('note').value.trim();
  const type = document.querySelector('.tab.active').dataset.type;

  if (!amount || amount <= 0) return alert('Please enter a valid amount');
  if (!category) return alert('Please select a category');
  if (!date) return alert('Please select a date');

  const transaction = {
    id: Date.now(),
    type,
    amount,
    category,
    date,
    note: note || null,
    timestamp: new Date().toISOString()
  };

  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);

  alert(`₹${amount} ${type} saved successfully!`);
  closeModal();
  updateDashboard();
};

// ==================== DELETE TRANSACTION ====================
const deleteTransaction = (id) => {
  if (!confirm('Are you sure you want to delete this transaction?')) return;
  const transactions = getTransactions().filter(t => t.id !== id);
  saveTransactions(transactions);
  updateDashboard();
};

// ==================== RENDER TRANSACTIONS ====================
const renderTransactions = () => {
  const transactions = getTransactions();
  const container = document.getElementById('transaction_container');
  container.innerHTML = '';

  if (transactions.length === 0) {
    container.innerHTML = '<p style="text-align:center; color:#888; padding:32px;">No transactions yet.</p>';
    return;
  }

  transactions
    .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id)
    .forEach(t => {
      const isIncome = t.type === 'income';
      const card = document.createElement('div');
      card.className = 'last_transaction_card';
      card.innerHTML = `
        <div class="transaction_svg">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="24" fill="${isIncome ? '#28a745' : '#dc3545'}" opacity="0.15"/>
            <path d="M24 ${isIncome ? '30V18M19 23l5-5 5 5' : '18v12M19 25l5 5 5-5'}"
                  stroke="${isIncome ? '#28a745' : '#dc3545'}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="transaction_details ${isIncome ? 'income' : 'expense'}">
          <h4>${isIncome ? '+' : '-'}${t.amount} ₹</h4>
          <p>${t.category} • ${formatDate(t.date)}</p>
          ${t.note ? `<small style="color:#666; margin-top:4px; display:block;">${t.note}</small>` : ''}
        </div>
        <button class="delete-btn" onclick="deleteTransaction(${t.id})" title="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3-3h8M10 11v6M14 11v6"/>
          </svg>
        </button>
      `;
      container.appendChild(card);
    });
};

// ==================== UPDATE AMOUNTS ====================
const updateAmounts = () => {
  const transactions = getTransactions();
  let income = 0, expense = 0;

  transactions.forEach(t => {
    if (t.type === 'income') income += parseFloat(t.amount);
    else expense += parseFloat(t.amount);
  });

  const balance = income - expense;

  document.querySelector('.total_amount span').textContent = `₹${balance.toFixed(2)}`;
  document.querySelector('.total_income span').textContent = `₹${income.toFixed(2)}`;
  document.querySelector('.total_expense span').textContent = `₹${expense.toFixed(2)}`;
};

// ==================== BAR CHART ====================
const populateYearFilter = () => {
  const transactions = getTransactions();
  const yearSelect = document.getElementById('yearFilter');
  if (!yearSelect) return;

  const years = new Set([new Date().getFullYear()]);
  transactions.forEach(t => years.add(new Date(t.date).getFullYear()));

  yearSelect.innerHTML = '';
  Array.from(years).sort((a, b) => b - a).forEach(year => {
    const opt = new Option(year, year, false, year === new Date().getFullYear());
    yearSelect.add(opt);
  });
};

const updateBarChart = () => {
  const selectedYear = parseInt(document.getElementById('yearFilter').value);
  const transactions = getTransactions();

  const monthlyData = {};
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  months.forEach(m => (monthlyData[`${m} ${selectedYear}`] = { income: 0, expense: 0 }));

  transactions.forEach(t => {
    const date = new Date(t.date);
    if (date.getFullYear() === selectedYear) {
      const key = `${date.toLocaleDateString('en-GB', { month: 'short' })} ${selectedYear}`;
      if (t.type === 'income') monthlyData[key].income += parseFloat(t.amount);
      else monthlyData[key].expense += parseFloat(t.amount);
    }
  });

  const labels = Object.keys(monthlyData);
  const incomeData = labels.map(k => monthlyData[k].income);
  const expenseData = labels.map(k => monthlyData[k].expense);

  if (barChartInstance) barChartInstance.destroy();

  barChartInstance = new Chart(document.getElementById('barChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Income', data: incomeData, backgroundColor: 'rgba(40, 167, 69, 0.85)', borderColor: '#28a745', borderWidth: 1, borderRadius: 6 },
        { label: 'Expense', data: expenseData, backgroundColor: 'rgba(220, 53, 69, 0.85)', borderColor: '#dc3545', borderWidth: 1, borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: { y: { beginAtZero: true, ticks: { callback: v => '₹' + v } } },
      animation: { duration: 800 }
    }
  });
};

// ================ PIE CHART: SHOW ALL CATEGORIES (Income + Expense) ================
const loadPieChartFilters = () => {
  const transactions = getTransactions();
  const yearSelect = document.getElementById("pieYearFilter");
  const monthSelect = document.getElementById("pieMonthFilter");

  // Populate Years (from any transaction)
  const years = new Set([new Date().getFullYear()]);
  transactions.forEach(t => years.add(new Date(t.date).getFullYear()));

  yearSelect.innerHTML = '<option value="">All Years</option>';
  Array.from(years).sort((a, b) => b - a).forEach(y => {
    const opt = new Option(y, y);
    if (y === new Date().getFullYear()) opt.selected = true;
    yearSelect.add(opt);
  });

  // Populate Months
  monthSelect.innerHTML = '<option value="">All Months</option>';
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  monthNames.forEach((name, i) => monthSelect.add(new Option(name, i)));

  // Initial render
  updatePieChart();
};

const updatePieChart = () => {
  const transactions = getTransactions();
  const selectedYear = document.getElementById("pieYearFilter").value ? parseInt(document.getElementById("pieYearFilter").value) : null;
  const selectedMonth = document.getElementById("pieMonthFilter").value;

  // Filter transactions by year/month
  const filtered = transactions.filter(t => {
    const d = new Date(t.date);
    const yearMatch = selectedYear ? d.getFullYear() === selectedYear : true;
    const monthMatch = selectedMonth !== "" ? d.getMonth() === parseInt(selectedMonth) : true;
    return yearMatch && monthMatch;
  });

  // Group by category (both income & expense)
  const categoryTotals = {};
  filtered.forEach(t => {
    const cat = t.category || "Uncategorized";
    const amount = parseFloat(t.amount);
    categoryTotals[cat] = (categoryTotals[cat] || 0) + amount;
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  // Show/hide no data message
  const noDataMsg = document.getElementById("noDataMessage");
  noDataMsg.style.display = labels.length === 0 ? "block" : "none";

  if (labels.length === 0) {
    if (pieChartInstance) pieChartInstance.destroy();
    return;
  }

  // Destroy previous chart
  if (pieChartInstance) pieChartInstance.destroy();

  // Beautiful color palette (enough for all categories)
  const colors = [
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f3722c', '#43aa8b', '#90be6d', '#577590',
    '#f94144', '#f8961e', '#f9844a', '#277da1', '#9b59b6', '#e74c3c', '#3498db', '#2ecc71'
  ];

  pieChartInstance = new Chart(document.getElementById('pieChart'), {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors.slice(0, labels.length),
        borderColor: '#fff',
        borderWidth: 3,
        hoverOffset: 16
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            font: { size: 13, weight: '500' },
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          callbacks: {
            label: context => {
              const label = context.label || '';
              const value = context.parsed;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
              return `${label}: ₹${value.toFixed(2)} (${percentage}%)`;
            }
          }
        }
      },
      animation: {
        animateRotate: true,
        duration: 1000
      }
    }
  });
};

// ==================== DASHBOARD UPDATE ====================
const updateDashboard = () => {
  updateAmounts();
  renderTransactions();
  populateYearFilter();
  updateBarChart();
  loadPieChartFilters();
};

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
  updateDashboard();
});

// Global functions
window.save = save;
window.deleteTransaction = deleteTransaction;
window.openModal = openModal;
window.closeModal = closeModal;
window.updateChartWithYear = updateBarChart;
window.updatePieChart = updatePieChart;