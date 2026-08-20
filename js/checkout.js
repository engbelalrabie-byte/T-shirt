/* =========================================================
   checkout.js — runs on checkout.html
   4 steps: customer -> delivery -> payment -> review
   ========================================================= */

const CheckoutState = { step:1, customer:{}, address:{}, payment:{method:'cod'} };

function initCheckout(){
  const root = document.getElementById('checkout-root');
  if(!root) return;
  if(!Cart.get().length){
    root.innerHTML = `<div class="empty-state"><h3>Your cart is empty.</h3><p><a href="shop.html">Go pick something out</a> before checking out.</p></div>`;
    return;
  }
  const user = Auth.currentUser();
  if(user){
    document.getElementById('cf-name').value = user.name;
    document.getElementById('cf-email').value = user.email;
    document.getElementById('cf-phone').value = user.phone || '';
  }
  renderSummaryPanel();
  wireStepNav();
  wirePaymentOptions();
  goToStep(1);
}

function renderSummaryPanel(){
  const wrap = document.getElementById('checkout-summary-items');
  if(!wrap) return;
  const items = Cart.get();
  wrap.innerHTML = items.map(i => `
    <div class="review-item">
      <img src="${i.image}" alt="${i.name}">
      <div>
        <div style="font-size:13px; font-weight:500;">${i.name}</div>
        <div style="font-size:11.5px; color:var(--stone);">Size ${i.size} · ${i.color} · Qty ${i.qty}</div>
      </div>
      <div style="margin-left:auto; font-family:var(--font-mono); font-size:13px;">${money(i.qty*i.price)}</div>
    </div>`).join('');
  document.getElementById('cs-subtotal').textContent = money(Cart.subtotal());
  document.getElementById('cs-shipping').textContent = Cart.shipping() === 0 ? 'Free' : money(Cart.shipping());
  document.getElementById('cs-total').textContent = money(Cart.total());
}

function goToStep(n){
  CheckoutState.step = n;
  document.querySelectorAll('.checkout-steps .step').forEach(el => {
    const s = Number(el.dataset.step);
    el.classList.toggle('active', s === n);
    el.classList.toggle('done', s < n);
  });
  document.querySelectorAll('.checkout-panel').forEach(el => {
    el.style.display = Number(el.dataset.panel) === n ? 'block' : 'none';
  });
  if(n === 4) renderReview();
  window.scrollTo({top:0, behavior:'smooth'});
}

function validateStep(n){
  let ok = true;
  const fields = document.querySelectorAll(`.checkout-panel[data-panel="${n}"] [data-required]`);
  fields.forEach(f => {
    const field = f.closest('.field');
    const empty = !f.value || !f.value.trim();
    const badEmail = f.type === 'email' && f.value && !/^\S+@\S+\.\S+$/.test(f.value);
    if(empty || badEmail){ field.classList.add('error'); ok = false; }
    else field.classList.remove('error');
  });
  return ok;
}

function wireStepNav(){
  document.querySelectorAll('[data-next]').forEach(btn => btn.addEventListener('click', () => {
    const current = CheckoutState.step;
    if(!validateStep(current)){ toast('Please complete the required fields.', 'error'); return; }
    if(current === 1){
      CheckoutState.customer = {
        name: document.getElementById('cf-name').value.trim(),
        email: document.getElementById('cf-email').value.trim(),
        phone: document.getElementById('cf-phone').value.trim()
      };
    }
    if(current === 2){
      CheckoutState.address = {
        country: document.getElementById('cf-country').value.trim(),
        city: document.getElementById('cf-city').value.trim(),
        area: document.getElementById('cf-area').value.trim(),
        address: document.getElementById('cf-address').value.trim(),
        building: document.getElementById('cf-building').value.trim(),
        instructions: document.getElementById('cf-instructions').value.trim()
      };
    }
    goToStep(current + 1);
  }));
  document.querySelectorAll('[data-back]').forEach(btn => btn.addEventListener('click', () => goToStep(CheckoutState.step - 1)));
  document.getElementById('place-order-btn')?.addEventListener('click', placeOrder);
}

function wirePaymentOptions(){
  document.querySelectorAll('.pay-option').forEach(opt => opt.addEventListener('click', () => {
    document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    CheckoutState.payment.method = opt.dataset.method;
    document.querySelectorAll('.pay-detail').forEach(d => d.style.display = 'none');
    document.getElementById('detail-' + opt.dataset.method).style.display = 'block';
  }));
}

function renderReview(){
  const c = CheckoutState.customer, a = CheckoutState.address, pay = CheckoutState.payment;
  document.getElementById('rv-customer').innerHTML = `${c.name}<br>${c.email} · ${c.phone}`;
  document.getElementById('rv-address').innerHTML = `${a.address}, ${a.building}<br>${a.area}, ${a.city}, ${a.country}${a.instructions ? '<br><em>' + a.instructions + '</em>' : ''}`;
  const payLabel = { cod:'Cash on Delivery', card:'Credit / Debit Card', digital:'Digital Wallet' };
  document.getElementById('rv-payment').textContent = payLabel[pay.method];
  renderSummaryPanel();
}

function placeOrder(){
  const btn = document.getElementById('place-order-btn');
  btn.disabled = true; btn.textContent = 'Placing order…';
  setTimeout(() => {
    const order = Orders.create({
      customer: CheckoutState.customer,
      address: CheckoutState.address,
      items: Cart.get(),
      payment: CheckoutState.payment
    });
    Cart.clear();
    window.location.href = `order-success.html?order=${order.id}`;
  }, 700);
}

document.addEventListener('DOMContentLoaded', initCheckout);
