/* =========================================================
   cart.js — runs on cart.html
   ========================================================= */

function renderCartPage(){
  const container = document.getElementById('cart-items');
  if(!container) return;
  const items = Cart.get();

  if(!items.length){
    document.getElementById('cart-layout').innerHTML = `
      <div class="cart-empty" style="grid-column:1/-1;">
        <h3 style="font-family:var(--font-display); font-size:26px; margin-bottom:10px;">Your cart is empty</h3>
        <p style="color:var(--stone); margin-bottom:26px;">Looks like you haven't added anything yet.</p>
        <a class="btn" href="shop.html">Continue Shopping</a>
      </div>`;
    return;
  }

  container.innerHTML = items.map(i => `
    <div class="cart-item" data-line="${i.lineId}">
      <img src="${i.image}" alt="${i.name}">
      <div>
        <h4>${i.name}</h4>
        <div class="meta">Size ${i.size} · ${i.color} · ${money(i.price)} each</div>
        <div class="row-actions">
          <div class="qty-selector">
            <button class="qty-dec">−</button>
            <span>${i.qty}</span>
            <button class="qty-inc">+</button>
          </div>
          <button class="remove">Remove</button>
        </div>
      </div>
      <div class="line-total">${money(i.qty * i.price)}</div>
    </div>`).join('');

  container.querySelectorAll('.cart-item').forEach(row => {
    const lineId = row.dataset.line;
    row.querySelector('.qty-inc').addEventListener('click', () => {
      const item = Cart.get().find(i => i.lineId === lineId);
      Cart.updateQty(lineId, item.qty + 1); renderCartPage(); renderSummary();
    });
    row.querySelector('.qty-dec').addEventListener('click', () => {
      const item = Cart.get().find(i => i.lineId === lineId);
      if(item.qty <= 1) return;
      Cart.updateQty(lineId, item.qty - 1); renderCartPage(); renderSummary();
    });
    row.querySelector('.remove').addEventListener('click', () => {
      Cart.remove(lineId); toast('Removed from cart'); renderCartPage(); renderSummary();
    });
  });

  renderSummary();
}

function renderSummary(){
  const sub = Cart.subtotal(), ship = Cart.shipping(), total = Cart.total();
  const subEl = document.getElementById('sum-subtotal');
  if(!subEl) return;
  subEl.textContent = money(sub);
  document.getElementById('sum-shipping').textContent = ship === 0 ? 'Free' : money(ship);
  document.getElementById('sum-total').textContent = money(total);
  const checkoutBtn = document.getElementById('checkout-btn');
  if(checkoutBtn) checkoutBtn.classList.toggle('btn', true);
}

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
  document.getElementById('promo-apply')?.addEventListener('click', () => {
    const code = document.getElementById('promo-code').value.trim();
    if(!code){ return; }
    toast('Promo code not recognized in demo mode.', 'error');
  });
});
