/* =========================================================
   auth.js — runs on login.html, register.html, account.html, orders.html
   ========================================================= */

function initLogin(){
  const form = document.getElementById('login-form');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('lf-email').value.trim();
    const password = document.getElementById('lf-password').value;
    try{
      Auth.login(email, password);
      toast('Welcome back.', 'success');
      setTimeout(() => window.location.href = 'account.html', 500);
    }catch(err){ toast(err.message, 'error'); }
  });
}

function initRegister(){
  const form = document.getElementById('register-form');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('rf-name').value.trim();
    const email = document.getElementById('rf-email').value.trim();
    const phone = document.getElementById('rf-phone').value.trim();
    const password = document.getElementById('rf-password').value;
    const confirm = document.getElementById('rf-confirm').value;
    if(password !== confirm){ toast('Passwords do not match.', 'error'); return; }
    if(password.length < 6){ toast('Password must be at least 6 characters.', 'error'); return; }
    try{
      Auth.register({name,email,phone,password});
      toast('Account created.', 'success');
      setTimeout(() => window.location.href = 'account.html', 500);
    }catch(err){ toast(err.message, 'error'); }
  });
}

function initAccountDashboard(){
  const root = document.getElementById('account-root');
  if(!root) return;
  Auth.requireAuth('login.html');
  const user = Auth.currentUser();
  if(!user) return;

  document.getElementById('acc-name').textContent = user.name;
  document.getElementById('acc-email').textContent = user.email;
  document.getElementById('acc-phone').textContent = user.phone || '—';
  document.getElementById('acc-since').textContent = formatDate(user.createdAt);

  const orders = Orders.byCustomerEmail(user.email);
  document.getElementById('acc-order-count').textContent = orders.length;
  const recentBox = document.getElementById('acc-recent-orders');
  if(recentBox){
    if(!orders.length){
      recentBox.innerHTML = `<div class="empty-state"><h3>No orders yet.</h3><p><a href="shop.html">Start shopping</a></p></div>`;
    } else {
      recentBox.innerHTML = orders.slice(0,5).map(orderRowHTML).join('');
    }
  }

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    Auth.logout(); window.location.href = 'index.html';
  });
}

function orderRowHTML(o){
  return `
    <tr>
      <td><strong>#${o.id}</strong></td>
      <td>${formatDate(o.createdAt)}</td>
      <td>${o.items.reduce((a,i)=>a+i.qty,0)} items</td>
      <td>${money(o.total)}</td>
      <td><span class="pill ${o.status}">${STATUS_LABEL[o.status]}</span></td>
      <td><a class="btn btn-sm btn-outline" href="tracking.html?order=${o.id}">Track</a></td>
    </tr>`;
}

function initOrdersPage(){
  const table = document.getElementById('orders-table-body');
  if(!table) return;
  Auth.requireAuth('login.html');
  const user = Auth.currentUser();
  if(!user) return;
  const orders = Orders.byCustomerEmail(user.email);
  if(!orders.length){
    document.getElementById('orders-wrap').innerHTML = `<div class="empty-state"><h3>No orders yet.</h3><p><a href="shop.html">Start shopping</a></p></div>`;
    return;
  }
  table.innerHTML = orders.map(orderRowHTML).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  initLogin();
  initRegister();
  initAccountDashboard();
  initOrdersPage();
});
