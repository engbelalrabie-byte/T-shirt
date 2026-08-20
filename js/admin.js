/* =========================================================
   admin.js — powers every page under /admin
   ========================================================= */

function initAdminLogin(){
  const form = document.getElementById('admin-login-form');
  if(!form) return;
  if(AdminAuth.isLoggedIn()){ window.location.href = 'dashboard.html'; return; }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('af-email').value.trim();
    const password = document.getElementById('af-password').value;
    try{
      AdminAuth.login(email, password);
      window.location.href = 'dashboard.html';
    }catch(err){ toast(err.message, 'error'); }
  });
}

function guardAdminPage(){
  if(!document.body.classList.contains('admin-body')) return;
  if(document.getElementById('admin-login-form')) return;
  AdminAuth.requireAuth();
  document.querySelectorAll('[data-admin-logout]').forEach(btn => btn.addEventListener('click', () => {
    AdminAuth.logout(); window.location.href = 'index.html';
  }));
}

/* ---------------- Dashboard / Overview ---------------- */
function initAdminOverview(){
  const root = document.getElementById('admin-overview');
  if(!root) return;
  const orders = Orders.all();
  const products = Products.all();
  const users = readJSON(LS.users, []);

  const totalRevenue = orders.filter(o=>o.payment.status==='paid' || o.status==='delivered').reduce((a,o)=>a+o.total,0);
  const today = new Date().toDateString();
  const todaySales = orders.filter(o => new Date(o.createdAt).toDateString() === today).reduce((a,o)=>a+o.total,0);
  const pending = orders.filter(o => !['delivered','cancelled','refunded','returned'].includes(o.status)).length;
  const completed = orders.filter(o => o.status === 'delivered').length;

  document.getElementById('kpi-revenue').textContent = money(totalRevenue);
  document.getElementById('kpi-today').textContent = money(todaySales);
  document.getElementById('kpi-orders').textContent = orders.length;
  document.getElementById('kpi-pending').textContent = pending;
  document.getElementById('kpi-completed').textContent = completed;
  document.getElementById('kpi-customers').textContent = users.length;
  document.getElementById('kpi-products').textContent = products.length;

  // simple 7-day revenue bar chart
  const days = [...Array(7)].map((_,i) => {
    const d = new Date(); d.setDate(d.getDate() - (6-i)); return d;
  });
  const dayTotals = days.map(d => orders.filter(o => new Date(o.createdAt).toDateString() === d.toDateString())
    .reduce((a,o)=>a+o.total,0));
  const max = Math.max(...dayTotals, 1);
  const chart = document.getElementById('bar-chart');
  if(chart){
    chart.innerHTML = days.map((d,i) => `
      <div class="col">
        <div class="bar" style="height:${Math.max(4,(dayTotals[i]/max)*140)}px" title="${money(dayTotals[i])}"></div>
        <div class="lbl">${d.toLocaleDateString('en-US',{weekday:'short'})}</div>
      </div>`).join('');
  }

  // order status donut legend (simple bars, no canvas dependency)
  const statusCounts = {};
  orders.forEach(o => statusCounts[o.status] = (statusCounts[o.status]||0)+1);
  const legend = document.getElementById('status-legend');
  const colors = { placed:'#A5741F', confirmed:'#3B4E9E', preparing:'#3B4E9E', shipped:'#2C6187', transit:'#2C6187', out:'#2C6187', delivered:'#3F6B4A', cancelled:'#A5342B', returned:'#8A8578', refunded:'#A5342B' };
  if(legend){
    legend.innerHTML = Object.keys(statusCounts).length ? Object.entries(statusCounts).map(([k,v]) => `
      <div class="row"><span class="k"><span class="dot" style="background:${colors[k]||'#999'}"></span>${STATUS_LABEL[k]}</span><span>${v}</span></div>`).join('')
      : `<p style="color:var(--stone); font-size:13px;">No orders yet in demo mode.</p>`;
  }

  const recentBody = document.getElementById('recent-orders-body');
  if(recentBody){
    recentBody.innerHTML = orders.slice(0,6).map(o => `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>${o.customer.name}</td>
        <td>${formatDate(o.createdAt)}</td>
        <td>${money(o.total)}</td>
        <td><span class="pill ${o.status}">${STATUS_LABEL[o.status]}</span></td>
      </tr>`).join('') || `<tr><td colspan="5" style="color:var(--stone);">No orders yet — place a demo order from the storefront to see it here.</td></tr>`;
  }
}

/* ---------------- Products ---------------- */
function initAdminProducts(){
  const body = document.getElementById('admin-products-body');
  if(!body) return;
  const render = (filter='') => {
    const list = Products.all().filter(p => p.name.toLowerCase().includes(filter.toLowerCase()) || p.sku.toLowerCase().includes(filter.toLowerCase()));
    body.innerHTML = list.map(p => `
      <tr>
        <td><img class="thumb-sm" src="${p.images[0]}" alt=""></td>
        <td><strong>${p.name}</strong><br><span style="color:var(--stone); font-size:11.5px;">${p.sku}</span></td>
        <td>${p.category}</td>
        <td>${money(p.price)}</td>
        <td>${Products.totalStock(p)}</td>
        <td>${Products.totalStock(p) > 0 ? '<span class="pill delivered">Active</span>' : '<span class="pill cancelled">Sold Out</span>'}</td>
        <td>
          <div class="row-actions-table">
            <button data-edit="${p.id}">Edit</button>
            <button data-del="${p.id}" class="danger">Delete</button>
          </div>
        </td>
      </tr>`).join('') || `<tr><td colspan="7" style="color:var(--stone);">No products match.</td></tr>`;

    body.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => {
      window.location.href = `add-product.html?id=${btn.dataset.edit}`;
    }));
    body.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => {
      confirmModal(`Delete this product?`, () => { Products.remove(btn.dataset.del); render(document.getElementById('admin-product-search').value); toast('Product deleted.'); });
    }));
  };
  document.getElementById('admin-product-search')?.addEventListener('input', e => render(e.target.value));
  render();
}

function initAddProduct(){
  const form = document.getElementById('product-form');
  if(!form) return;
  const editId = qs('id');
  const catSelect = document.getElementById('pf-category');
  catSelect.innerHTML = Products.categories().map(c => `<option value="${c}">${c}</option>`).join('');

  const sizeOptions = ['XS','S','M','L','XL','XXL','30','32','34','36','38'];
  const sizeBox = document.getElementById('pf-sizes');
  sizeBox.innerHTML = sizeOptions.map(s => `<span class="checkbox-chip" data-size="${s}">${s}</span>`).join('');
  sizeBox.querySelectorAll('.checkbox-chip').forEach(c => c.addEventListener('click', () => c.classList.toggle('selected')));

  let editing = null;
  if(editId){
    editing = Products.get(editId);
    if(editing){
      document.getElementById('form-title').textContent = 'Edit Product';
      document.getElementById('pf-name').value = editing.name;
      document.getElementById('pf-sku').value = editing.sku;
      document.getElementById('pf-category').value = editing.category;
      document.getElementById('pf-price').value = editing.price;
      document.getElementById('pf-compare').value = editing.compareAtPrice || '';
      document.getElementById('pf-material').value = editing.material;
      document.getElementById('pf-description').value = editing.description;
      document.getElementById('pf-colors').value = editing.colors.join(', ');
      document.getElementById('pf-images').value = editing.images.join(', ');
      editing.sizes.forEach(s => sizeBox.querySelector(`[data-size="${s}"]`)?.classList.add('selected'));
      document.getElementById('image-preview-row').innerHTML = editing.images.map(i => `<img class="thumb-sm" src="${i}">`).join('');
    }
  }

  document.getElementById('pf-images')?.addEventListener('input', e => {
    const urls = e.target.value.split(',').map(s=>s.trim()).filter(Boolean);
    document.getElementById('image-preview-row').innerHTML = urls.map(u => `<img class="thumb-sm" src="${u}">`).join('');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const sizes = [...sizeBox.querySelectorAll('.selected')].map(c => c.dataset.size);
    if(!sizes.length){ toast('Select at least one size.', 'error'); return; }
    const images = document.getElementById('pf-images').value.split(',').map(s=>s.trim()).filter(Boolean);
    if(!images.length){ toast('Add at least one image URL.', 'error'); return; }
    const stock = {};
    sizes.forEach(s => stock[s] = editing?.stock?.[s] ?? Number(document.getElementById('pf-stock').value || 10));

    const product = {
      id: editing?.id || uid('mf'),
      sku: document.getElementById('pf-sku').value.trim(),
      name: document.getElementById('pf-name').value.trim(),
      category: document.getElementById('pf-category').value,
      price: Number(document.getElementById('pf-price').value),
      compareAtPrice: document.getElementById('pf-compare').value ? Number(document.getElementById('pf-compare').value) : null,
      colors: document.getElementById('pf-colors').value.split(',').map(s=>s.trim()).filter(Boolean),
      sizes, stock,
      material: document.getElementById('pf-material').value.trim(),
      description: document.getElementById('pf-description').value.trim(),
      tags: editing?.tags || [],
      images
    };
    Products.save(product);
    toast(editing ? 'Product updated.' : 'Product created.', 'success');
    setTimeout(() => window.location.href = 'products.html', 500);
  });

  document.getElementById('pf-new-category')?.addEventListener('click', () => {
    const name = prompt('New category name:');
    if(name){ Products.addCategory(name); catSelect.innerHTML = Products.categories().map(c => `<option value="${c}">${c}</option>`).join(''); catSelect.value = name; }
  });
}

/* ---------------- Categories ---------------- */
function initAdminCategories(){
  const list = document.getElementById('category-list');
  if(!list) return;
  const render = () => {
    list.innerHTML = Products.categories().map(c => {
      const count = Products.all().filter(p => p.category === c).length;
      return `<tr><td>${c}</td><td>${count} products</td><td><div class="row-actions-table"><button data-del-cat="${c}" class="danger">Delete</button></div></td></tr>`;
    }).join('');
    list.querySelectorAll('[data-del-cat]').forEach(btn => btn.addEventListener('click', () => {
      confirmModal(`Delete category "${btn.dataset.delCat}"?`, () => { Products.removeCategory(btn.dataset.delCat); render(); });
    }));
  };
  document.getElementById('add-category-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('new-category-name');
    if(input.value.trim()){ Products.addCategory(input.value.trim()); input.value=''; render(); toast('Category added.', 'success'); }
  });
  render();
}

/* ---------------- Inventory ---------------- */
function initAdminInventory(){
  const body = document.getElementById('inventory-body');
  if(!body) return;
  const rows = [];
  Products.all().forEach(p => {
    p.sizes.forEach(s => {
      const stock = p.stock?.[s] ?? 0;
      rows.push({ name:p.name, sku:p.sku, size:s, color:p.colors[0], stock });
    });
  });
  body.innerHTML = rows.map(r => {
    const pct = Math.min(100, (r.stock/20)*100);
    const cls = r.stock === 0 ? 'out' : r.stock <= 5 ? 'low' : '';
    const label = r.stock === 0 ? 'Out of stock' : r.stock <= 5 ? 'Low stock' : 'In stock';
    return `<tr>
      <td>${r.name}</td><td>${r.sku}</td><td>${r.size}</td><td>${r.color}</td>
      <td><span class="stock-bar ${cls}"><span style="width:${pct}%"></span></span>${r.stock} units</td>
      <td><span class="pill ${r.stock===0?'cancelled':r.stock<=5?'placed':'delivered'}">${label}</span></td>
    </tr>`;
  }).join('');
}

/* ---------------- Orders ---------------- */
function initAdminOrders(){
  const body = document.getElementById('admin-orders-body');
  if(!body) return;
  const render = (filter='all', search='') => {
    let orders = Orders.all();
    if(filter !== 'all') orders = orders.filter(o => o.status === filter);
    if(search) orders = orders.filter(o => o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.name.toLowerCase().includes(search.toLowerCase()));
    body.innerHTML = orders.map(o => `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>${o.customer.name}<br><span style="color:var(--stone); font-size:11.5px;">${o.customer.email}</span></td>
        <td>${formatDate(o.createdAt)}</td>
        <td>${o.items.reduce((a,i)=>a+i.qty,0)} items</td>
        <td>${money(o.total)}</td>
        <td>${o.payment.method.toUpperCase()}<br><span style="color:var(--stone); font-size:11.5px;">${o.payment.status}</span></td>
        <td><span class="pill ${o.status}">${STATUS_LABEL[o.status]}</span></td>
        <td><button data-view="${o.id}" class="btn btn-sm btn-outline">Open</button></td>
      </tr>`).join('') || `<tr><td colspan="8" style="color:var(--stone);">No orders match.</td></tr>`;
    body.querySelectorAll('[data-view]').forEach(btn => btn.addEventListener('click', () => openOrderModal(btn.dataset.view)));
  };
  document.getElementById('order-status-filter')?.addEventListener('change', e => render(e.target.value, document.getElementById('order-search').value));
  document.getElementById('order-search')?.addEventListener('input', e => render(document.getElementById('order-status-filter').value, e.target.value));
  render();

  document.getElementById('order-modal-close')?.addEventListener('click', () => document.getElementById('order-modal').classList.remove('open'));
}

function openOrderModal(orderId){
  const order = Orders.get(orderId);
  if(!order) return;
  const modal = document.getElementById('order-modal');
  document.getElementById('om-id').textContent = '#' + order.id;
  document.getElementById('om-customer').innerHTML = `${order.customer.name}<br>${order.customer.email}<br>${order.customer.phone}`;
  document.getElementById('om-address').innerHTML = `${order.address.address}, ${order.address.building}<br>${order.address.area}, ${order.address.city}, ${order.address.country}`;
  document.getElementById('om-items').innerHTML = order.items.map(i => `
    <div class="review-item"><img src="${i.image}"><div><div style="font-size:12.5px;">${i.name}</div><div style="font-size:11px; color:var(--stone);">Size ${i.size} · ${i.color} · Qty ${i.qty}</div></div><div style="margin-left:auto; font-family:var(--font-mono); font-size:12.5px;">${money(i.qty*i.price)}</div></div>`).join('');
  document.getElementById('om-payment').textContent = `${order.payment.method.toUpperCase()} — ${order.payment.status}`;
  document.getElementById('om-total').textContent = money(order.total);

  const statusSelect = document.getElementById('om-status-select');
  statusSelect.value = order.status;
  const updateBtn = document.getElementById('om-update-status');
  updateBtn.onclick = () => {
    Orders.updateStatus(order.id, statusSelect.value);
    toast('Order status updated.', 'success');
    openOrderModal(order.id);
    initAdminOrders();
    initAdminOverview();
  };
  document.getElementById('om-cancel-btn').onclick = () => {
    confirmModal('Cancel this order?', () => {
      Orders.updateStatus(order.id, 'cancelled', 'Cancelled by admin.');
      toast('Order cancelled.');
      openOrderModal(order.id);
      initAdminOrders();
    });
  };
  modal.classList.add('open');
}

/* ---------------- Customers ---------------- */
function initAdminCustomers(){
  const body = document.getElementById('customers-body');
  if(!body) return;
  const users = readJSON(LS.users, []);
  const orders = Orders.all();
  body.innerHTML = users.map(u => {
    const userOrders = orders.filter(o => o.customer.email.toLowerCase() === u.email.toLowerCase());
    const spend = userOrders.reduce((a,o)=>a+o.total,0);
    return `<tr>
      <td>${u.name}</td><td>${u.email}</td><td>${u.phone||'—'}</td>
      <td>${formatDate(u.createdAt)}</td><td>${userOrders.length}</td><td>${money(spend)}</td>
    </tr>`;
  }).join('') || `<tr><td colspan="6" style="color:var(--stone);">No registered customers yet — register one from the storefront.</td></tr>`;
}

/* ---------------- shared modal ---------------- */
function confirmModal(message, onConfirm){
  const modal = document.getElementById('confirm-modal');
  document.getElementById('confirm-modal-text').textContent = message;
  modal.classList.add('open');
  const yes = document.getElementById('confirm-modal-yes');
  const no = document.getElementById('confirm-modal-no');
  const close = () => modal.classList.remove('open');
  yes.onclick = () => { close(); onConfirm(); };
  no.onclick = close;
}

document.addEventListener('DOMContentLoaded', () => {
  initAdminLogin();
  guardAdminPage();
  initAdminOverview();
  initAdminProducts();
  initAddProduct();
  initAdminCategories();
  initAdminInventory();
  initAdminOrders();
  initAdminCustomers();
});
