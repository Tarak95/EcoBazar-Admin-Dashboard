/* =====================================================
   EcoBazar Dashboard — app.js
   ===================================================== */

/* ── Utility ── */
const $  = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const fmt = (n) => '৳ ' + Number(n).toLocaleString('en-IN');
const statusClass = (s) => s.toLowerCase();

/* ── Toast ── */
function showToast(msg, color = '#2D6A4F') {
  const t = $('#toast');
  t.textContent = msg;
  t.style.background = color;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

/* ── Modal helpers ── */
let modalSaveCallback = null;

function openModal(title, bodyHTML, onSave) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHTML;
  modalSaveCallback = onSave;
  $('#modalOverlay').classList.add('open');
}

function closeModal() {
  $('#modalOverlay').classList.remove('open');
  modalSaveCallback = null;
}

$('#modalClose').addEventListener('click', closeModal);
$('#modalCancel').addEventListener('click', closeModal);
$('#modalOverlay').addEventListener('click', (e) => {
  if (e.target === $('#modalOverlay')) closeModal();
});
$('#modalSave').addEventListener('click', () => {
  if (modalSaveCallback) modalSaveCallback();
});

/* ── Page Navigation ── */
function navigateTo(page) {
  $$('.page').forEach(p => p.classList.remove('active'));
  $$('.nav-item').forEach(a => a.classList.remove('active'));

  const pageEl = $(`#page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  const navItem = $(`.nav-item[data-page="${page}"]`);
  if (navItem) navItem.classList.add('active');

  const titles = {
    dashboard:'Dashboard', orders:'Orders', products:'Products',
    customers:'Customers', analytics:'Analytics', reports:'Reports', settings:'Settings'
  };
  $('#pageTitle').textContent = titles[page] || page;

  // Render page-specific content
  if (page === 'orders')    renderOrders();
  if (page === 'products')  renderProducts();
  if (page === 'customers') renderCustomers();
  if (page === 'analytics') setTimeout(renderAnalyticsCharts, 80);
}

$$('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(item.dataset.page);
    // mobile: close sidebar
    $('#sidebar').classList.remove('open');
  });
});

$$('.view-all-link').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(a.dataset.page);
  });
});

// Sidebar toggle (mobile)
$('#sidebarToggle').addEventListener('click', () => {
  $('#sidebar').classList.toggle('open');
});

/* ════════════════════════════════════════════════════
   DASHBOARD
   ════════════════════════════════════════════════════ */

/* ── Stat counters ── */
function animateCount(el, target, prefix = '', isInt = true) {
  let start = 0;
  const dur = 900;
  const step = (ts) => {
    if (!start) start = ts;
    const prog = Math.min((ts - start) / dur, 1);
    const eased = 1 - Math.pow(1 - prog, 3);
    const val = Math.round(eased * target);
    el.textContent = prefix + (isInt ? val.toLocaleString('en-IN') : val);
    if (prog < 1) requestAnimationFrame(step);
    else el.textContent = prefix + target.toLocaleString('en-IN');
  };
  requestAnimationFrame(step);
}

function renderStats() {
  animateCount($('#stat-revenue'), DB.stats.revenue, '৳ ');
  animateCount($('#stat-orders'),    DB.stats.orders);
  animateCount($('#stat-customers'), DB.stats.customers);
  animateCount($('#stat-products'),  DB.stats.products);
}

/* ── Today date ── */
$('#todayDate').textContent = new Date().toLocaleDateString('en-GB',
  { weekday:'long', year:'numeric', month:'long', day:'numeric' });

/* ── Sales Chart ── */
let salesChartInst = null;

function getSalesData(filter) {
  if (filter === 'Last 30 Days') return DB.salesMonth;
  if (filter === 'This Year')    return DB.salesYear;
  return DB.salesWeek;
}

function renderSalesChart(filter = 'Last 7 Days') {
  const ctx = $('#salesChart').getContext('2d');
  const d   = getSalesData(filter);
  if (salesChartInst) salesChartInst.destroy();
  salesChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: d.labels,
      datasets: [{
        label: 'Sales (৳)',
        data: d.values,
        borderColor: '#52B788',
        backgroundColor: 'rgba(82,183,136,0.12)',
        pointBackgroundColor: '#2D6A4F',
        pointRadius: 5,
        tension: 0.42,
        fill: true,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false }, tooltip: {
        callbacks: { label: (ctx) => ' ৳ ' + ctx.raw.toLocaleString('en-IN') }
      }},
      scales: {
        x: { grid: { display: false }, ticks: { font: { family: 'DM Sans', size: 11 } } },
        y: { grid: { color: '#f0f4f1' }, ticks: {
          font: { family: 'DM Sans', size: 11 },
          callback: (v) => '৳' + (v/1000).toFixed(0) + 'k'
        }}
      }
    }
  });
}

$('#chartFilter').addEventListener('change', (e) => renderSalesChart(e.target.value));

/* ── Category Donut ── */
function renderCategoryChart() {
  const ctx = $('#categoryChart').getContext('2d');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: DB.categories.map(c => c.name),
      datasets: [{ data: DB.categories.map(c => c.pct), backgroundColor: DB.categories.map(c => c.color), borderWidth: 0 }]
    },
    options: {
      responsive: true,
      cutout: '68%',
      plugins: { legend: { display: false }, tooltip: {
        callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw}%` }
      }}
    }
  });
  const legend = $('#categoryLegend');
  legend.innerHTML = DB.categories.map(c =>
    `<li><span class="legend-dot" style="background:${c.color}"></span>
     <span class="legend-name">${c.name}</span>
     <span class="legend-pct">${c.pct}%</span></li>`
  ).join('');
}

/* ── Top Products ── */
function renderTopProducts() {
  $('#topProductList').innerHTML = DB.topProducts.map((p, i) =>
    `<li>
      <span class="prod-rank">${i+1}</span>
      <span class="prod-emoji">${p.emoji}</span>
      <span class="prod-name">${p.name}</span>
      <span class="prod-sales">${p.sales} sold</span>
      <div class="prod-bar-wrap"><div class="prod-bar" style="width:${p.pct}%"></div></div>
    </li>`
  ).join('');
}

/* ── Recent Orders Table ── */
function renderRecentOrders() {
  const tbody = $('#recentOrdersTable tbody');
  const recent = DB.orders.slice(0, 5);
  tbody.innerHTML = recent.map(o =>
    `<tr>
      <td><strong>${o.id}</strong></td>
      <td>${o.customer}</td>
      <td><strong>${fmt(o.amount)}</strong></td>
      <td><span class="status-badge ${statusClass(o.status)}">${o.status}</span></td>
    </tr>`
  ).join('');
}

/* ════════════════════════════════════════════════════
   ORDERS PAGE
   ════════════════════════════════════════════════════ */

function renderOrders(filter = '', status = '') {
  const tbody = $('#ordersTable tbody');
  let data = [...DB.orders];
  if (filter) data = data.filter(o =>
    o.id.toLowerCase().includes(filter) ||
    o.customer.toLowerCase().includes(filter) ||
    o.product.toLowerCase().includes(filter)
  );
  if (status) data = data.filter(o => o.status === status);
  tbody.innerHTML = data.length ? data.map(o =>
    `<tr>
      <td><strong>${o.id}</strong></td>
      <td>${o.customer}</td>
      <td>${o.product}</td>
      <td><strong>${fmt(o.amount)}</strong></td>
      <td>${o.date}</td>
      <td><span class="status-badge ${statusClass(o.status)}">${o.status}</span></td>
      <td>
        <button class="btn-icon edit" onclick="editOrder('${o.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-icon delete" onclick="deleteOrder('${o.id}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`
  ).join('') : `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:30px">No orders found.</td></tr>`;
}

// Filters
$('#orderSearch').addEventListener('input', () => {
  renderOrders($('#orderSearch').value.toLowerCase(), $('#orderStatusFilter').value);
});
$('#orderStatusFilter').addEventListener('change', () => {
  renderOrders($('#orderSearch').value.toLowerCase(), $('#orderStatusFilter').value);
});

// Add Order
$('#addOrderBtn').addEventListener('click', () => {
  openModal('New Order',
    `<div class="form-group"><label>Customer Name</label><input id="o-cust" type="text" placeholder="Customer Name"/></div>
     <div class="form-group"><label>Product</label><input id="o-prod" type="text" placeholder="Product Name"/></div>
     <div class="form-group"><label>Amount (৳)</label><input id="o-amt" type="number" placeholder="0"/></div>
     <div class="form-group"><label>Status</label>
       <select id="o-status"><option>Pending</option><option>Processing</option><option>Delivered</option><option>Cancelled</option></select>
     </div>`,
    () => {
      const cust = $('#o-cust').value.trim();
      const prod = $('#o-prod').value.trim();
      const amt  = parseInt($('#o-amt').value) || 0;
      const stat = $('#o-status').value;
      if (!cust || !prod) { showToast('Fill all fields!', '#E76F51'); return; }
      const newId = '#ECO-' + (1000 + DB.orders.length + 1);
      DB.orders.unshift({ id: newId, customer: cust, product: prod, amount: amt, date: new Date().toISOString().slice(0,10), status: stat });
      DB.stats.orders++;
      $('#stat-orders').textContent = DB.stats.orders.toLocaleString('en-IN');
      renderOrders();
      renderRecentOrders();
      closeModal();
      showToast('✅ Order added successfully!');
    }
  );
});

window.editOrder = (id) => {
  const o = DB.orders.find(x => x.id === id);
  if (!o) return;
  openModal('Edit Order',
    `<div class="form-group"><label>Customer Name</label><input id="eo-cust" value="${o.customer}"/></div>
     <div class="form-group"><label>Product</label><input id="eo-prod" value="${o.product}"/></div>
     <div class="form-group"><label>Amount (৳)</label><input id="eo-amt" type="number" value="${o.amount}"/></div>
     <div class="form-group"><label>Status</label>
       <select id="eo-status">
         ${['Pending','Processing','Delivered','Cancelled'].map(s =>
           `<option${s===o.status?' selected':''}>${s}</option>`).join('')}
       </select>
     </div>`,
    () => {
      o.customer = $('#eo-cust').value.trim();
      o.product  = $('#eo-prod').value.trim();
      o.amount   = parseInt($('#eo-amt').value) || o.amount;
      o.status   = $('#eo-status').value;
      renderOrders();
      renderRecentOrders();
      closeModal();
      showToast('✅ Order updated!');
    }
  );
};

window.deleteOrder = (id) => {
  if (!confirm('Delete this order?')) return;
  const idx = DB.orders.findIndex(x => x.id === id);
  if (idx >= 0) { DB.orders.splice(idx, 1); DB.stats.orders--; }
  $('#stat-orders').textContent = DB.stats.orders.toLocaleString('en-IN');
  renderOrders();
  renderRecentOrders();
  showToast('🗑 Order deleted.', '#E76F51');
};

/* ════════════════════════════════════════════════════
   PRODUCTS PAGE
   ════════════════════════════════════════════════════ */

function renderProducts(search = '', cat = '') {
  let data = [...DB.products];
  if (search) data = data.filter(p => p.name.toLowerCase().includes(search) || p.cat.toLowerCase().includes(search));
  if (cat)    data = data.filter(p => p.cat === cat);
  const grid = $('#productGrid');
  grid.innerHTML = data.length ? data.map(p =>
    `<div class="product-card">
      ${p.lowStock ? '<span class="low-stock-tag">Low Stock</span>' : ''}
      <div class="p-emoji">${p.emoji}</div>
      <div class="p-name">${p.name}</div>
      <div class="p-cat"><i class="fa-solid fa-tag" style="font-size:10px;color:var(--muted)"></i> ${p.cat}</div>
      <div class="p-price">${fmt(p.price)}</div>
      <div class="p-stock">Stock: <strong>${p.stock}</strong> units</div>
      <div class="p-actions">
        <button class="btn-icon edit" onclick="editProduct(${p.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-icon delete" onclick="deleteProduct(${p.id})"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>`
  ).join('') : `<p style="color:var(--muted);padding:30px">No products found.</p>`;
}

$('#productSearch').addEventListener('input', () =>
  renderProducts($('#productSearch').value.toLowerCase(), $('#productCategoryFilter').value));
$('#productCategoryFilter').addEventListener('change', () =>
  renderProducts($('#productSearch').value.toLowerCase(), $('#productCategoryFilter').value));

$('#addProductBtn').addEventListener('click', () => {
  openModal('Add Product',
    `<div class="form-group"><label>Product Name</label><input id="pp-name" placeholder="Product Name"/></div>
     <div class="form-group"><label>Category</label>
       <select id="pp-cat"><option>Vegetables</option><option>Fruits</option><option>Dairy</option><option>Grains</option></select>
     </div>
     <div class="form-group"><label>Emoji / Icon</label><input id="pp-emoji" placeholder="🥬" maxlength="4"/></div>
     <div class="form-group"><label>Price (৳)</label><input id="pp-price" type="number" placeholder="0"/></div>
     <div class="form-group"><label>Stock</label><input id="pp-stock" type="number" placeholder="0"/></div>`,
    () => {
      const name  = $('#pp-name').value.trim();
      const cat   = $('#pp-cat').value;
      const emoji = $('#pp-emoji').value || '📦';
      const price = parseInt($('#pp-price').value) || 0;
      const stock = parseInt($('#pp-stock').value) || 0;
      if (!name) { showToast('Enter product name!', '#E76F51'); return; }
      const id = DB.products.length + 1;
      DB.products.push({ id, name, cat, emoji, price, stock, lowStock: stock < 10 });
      DB.stats.products++;
      $('#stat-products').textContent = DB.stats.products.toLocaleString('en-IN');
      renderProducts();
      closeModal();
      showToast('✅ Product added!');
    }
  );
});

window.editProduct = (id) => {
  const p = DB.products.find(x => x.id === id);
  if (!p) return;
  openModal('Edit Product',
    `<div class="form-group"><label>Product Name</label><input id="ep-name" value="${p.name}"/></div>
     <div class="form-group"><label>Category</label>
       <select id="ep-cat">
         ${['Vegetables','Fruits','Dairy','Grains'].map(c=>
           `<option${c===p.cat?' selected':''}>${c}</option>`).join('')}
       </select>
     </div>
     <div class="form-group"><label>Emoji</label><input id="ep-emoji" value="${p.emoji}" maxlength="4"/></div>
     <div class="form-group"><label>Price (৳)</label><input id="ep-price" type="number" value="${p.price}"/></div>
     <div class="form-group"><label>Stock</label><input id="ep-stock" type="number" value="${p.stock}"/></div>`,
    () => {
      p.name  = $('#ep-name').value.trim() || p.name;
      p.cat   = $('#ep-cat').value;
      p.emoji = $('#ep-emoji').value || p.emoji;
      p.price = parseInt($('#ep-price').value) || p.price;
      p.stock = parseInt($('#ep-stock').value) || 0;
      p.lowStock = p.stock < 10;
      renderProducts();
      closeModal();
      showToast('✅ Product updated!');
    }
  );
};

window.deleteProduct = (id) => {
  if (!confirm('Delete this product?')) return;
  const idx = DB.products.findIndex(x => x.id === id);
  if (idx >= 0) { DB.products.splice(idx, 1); DB.stats.products--; }
  $('#stat-products').textContent = DB.stats.products.toLocaleString('en-IN');
  renderProducts();
  showToast('🗑 Product deleted.', '#E76F51');
};

/* ════════════════════════════════════════════════════
   CUSTOMERS PAGE
   ════════════════════════════════════════════════════ */

function renderCustomers(search = '') {
  let data = [...DB.customers];
  if (search) data = data.filter(c =>
    c.name.toLowerCase().includes(search) ||
    c.email.toLowerCase().includes(search)
  );
  const tbody = $('#customersTable tbody');
  tbody.innerHTML = data.length ? data.map((c, i) =>
    `<tr>
      <td><div style="display:flex;align-items:center;gap:8px">
        <div style="width:32px;height:32px;background:var(--green-pale);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;color:var(--green)">
          ${c.name.split(' ').map(x=>x[0]).join('').slice(0,2)}
        </div>${c.name}
      </div></td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td>${c.orders}</td>
      <td><strong>${fmt(c.spent)}</strong></td>
      <td>
        <button class="btn-icon edit" onclick="editCustomer(${i})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-icon delete" onclick="deleteCustomer(${i})"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`
  ).join('') : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:30px">No customers found.</td></tr>`;
}

$('#customerSearch').addEventListener('input', () =>
  renderCustomers($('#customerSearch').value.toLowerCase()));

$('#addCustomerBtn').addEventListener('click', () => {
  openModal('Add Customer',
    `<div class="form-group"><label>Full Name</label><input id="nc-name" placeholder="Full Name"/></div>
     <div class="form-group"><label>Email</label><input id="nc-email" type="email" placeholder="email@example.com"/></div>
     <div class="form-group"><label>Phone</label><input id="nc-phone" placeholder="01xxx-xxxxxx"/></div>`,
    () => {
      const name  = $('#nc-name').value.trim();
      const email = $('#nc-email').value.trim();
      const phone = $('#nc-phone').value.trim();
      if (!name || !email) { showToast('Fill required fields!', '#E76F51'); return; }
      DB.customers.push({ name, email, phone, orders:0, spent:0 });
      DB.stats.customers++;
      $('#stat-customers').textContent = DB.stats.customers.toLocaleString('en-IN');
      renderCustomers();
      closeModal();
      showToast('✅ Customer added!');
    }
  );
});

window.editCustomer = (idx) => {
  const c = DB.customers[idx];
  openModal('Edit Customer',
    `<div class="form-group"><label>Full Name</label><input id="ec-name" value="${c.name}"/></div>
     <div class="form-group"><label>Email</label><input id="ec-email" value="${c.email}"/></div>
     <div class="form-group"><label>Phone</label><input id="ec-phone" value="${c.phone}"/></div>`,
    () => {
      c.name  = $('#ec-name').value.trim() || c.name;
      c.email = $('#ec-email').value.trim() || c.email;
      c.phone = $('#ec-phone').value.trim() || c.phone;
      renderCustomers();
      closeModal();
      showToast('✅ Customer updated!');
    }
  );
};

window.deleteCustomer = (idx) => {
  if (!confirm('Delete this customer?')) return;
  DB.customers.splice(idx, 1);
  DB.stats.customers--;
  $('#stat-customers').textContent = DB.stats.customers.toLocaleString('en-IN');
  renderCustomers();
  showToast('🗑 Customer deleted.', '#E76F51');
};

/* ════════════════════════════════════════════════════
   ANALYTICS CHARTS
   ════════════════════════════════════════════════════ */

let analyticsRendered = false;

function renderAnalyticsCharts() {
  if (analyticsRendered) return;
  analyticsRendered = true;

  // Monthly Revenue
  new Chart($('#monthlyChart').getContext('2d'), {
    type: 'bar',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      datasets: [{ label: 'Revenue (৳)', data: DB.monthlyRevenue,
        backgroundColor: 'rgba(82,183,136,0.7)', borderRadius: 8, borderSkipped: false }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false }, tooltip: {
        callbacks: { label: (ctx) => ' ৳ ' + ctx.raw.toLocaleString('en-IN') }
      }},
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: '#f0f4f1' }, ticks: { callback: v => '৳' + (v/1000).toFixed(0) + 'k' } }
      }
    }
  });

  // Order Status
  const os = DB.orderStatus;
  new Chart($('#statusChart').getContext('2d'), {
    type: 'pie',
    data: {
      labels: Object.keys(os),
      datasets: [{ data: Object.values(os), backgroundColor: ['#52B788','#1B4965','#E76F51','#e63946'], borderWidth: 0 }]
    },
    options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { family: 'DM Sans' } } } } }
  });

  // Customer Growth
  new Chart($('#growthChart').getContext('2d'), {
    type: 'line',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      datasets: [{ label: 'New Customers', data: DB.customerGrowth,
        borderColor: '#9D4EDD', backgroundColor: 'rgba(157,78,221,0.1)',
        tension: 0.4, fill: true, pointBackgroundColor: '#9D4EDD', pointRadius: 4 }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: '#f0f4f1' } }
      }
    }
  });
}

/* ════════════════════════════════════════════════════
   SETTINGS
   ════════════════════════════════════════════════════ */

$('#saveSettings').addEventListener('click', () => {
  showToast('✅ Settings saved successfully!');
});

/* ════════════════════════════════════════════════════
   INIT
   ════════════════════════════════════════════════════ */

function init() {
  renderStats();
  renderSalesChart();
  renderCategoryChart();
  renderTopProducts();
  renderRecentOrders();
}

init();
