/* =========================================================
   product-detail.js — runs only on product.html
   ========================================================= */

const PDPState = { product:null, size:null, color:null, qty:1, imgIndex:0 };

function initPDP(){
  const root = document.getElementById('pdp-root');
  if(!root) return;
  const id = qs('id');
  const product = Products.get(id);
  if(!product){
    root.innerHTML = `<div class="empty-state"><h3>Product not found.</h3><p>It may have been removed. <a href="shop.html">Back to shop</a></p></div>`;
    return;
  }
  PDPState.product = product;
  PDPState.color = product.colors[0];
  document.title = product.name + ' — Meridian & Co.';
  render();
  wireAccordion();
  renderRelated(product);
}

function stockFor(size){
  const p = PDPState.product;
  if(!size) return Products.totalStock(p);
  return p.stock?.[size] ?? 0;
}

function render(){
  const p = PDPState.product;
  const onSale = p.compareAtPrice && p.compareAtPrice > p.price;
  const totalStock = Products.totalStock(p);

  document.getElementById('pdp-thumbs').innerHTML = p.images.map((img,i) =>
    `<img src="${img}" class="${i===PDPState.imgIndex?'active':''}" data-i="${i}" alt="${p.name} view ${i+1}">`).join('');
  document.getElementById('pdp-main-img').src = p.images[PDPState.imgIndex];
  document.querySelectorAll('#pdp-thumbs img').forEach(img => img.addEventListener('click', () => {
    PDPState.imgIndex = Number(img.dataset.i); render();
  }));

  document.getElementById('pdp-cat').textContent = p.category;
  document.getElementById('pdp-name').textContent = p.name;
  document.getElementById('pdp-price').innerHTML = onSale
    ? `<span class="compare">${money(p.compareAtPrice)}</span> <span class="now">${money(p.price)}</span>`
    : money(p.price);

  const stockFlag = document.getElementById('pdp-stock');
  const sizeStock = PDPState.size ? stockFor(PDPState.size) : null;
  if(totalStock === 0){
    stockFlag.innerHTML = `<span class="dot"></span> Out of stock`; stockFlag.className = 'stock-flag out';
  } else if(PDPState.size && sizeStock === 0){
    stockFlag.innerHTML = `<span class="dot"></span> Out of stock in ${PDPState.size}`; stockFlag.className = 'stock-flag out';
  } else if(PDPState.size && sizeStock <= 4){
    stockFlag.innerHTML = `<span class="dot"></span> Only ${sizeStock} left in ${PDPState.size}`; stockFlag.className = 'stock-flag low';
  } else {
    stockFlag.innerHTML = `<span class="dot"></span> In stock — ready to ship`; stockFlag.className = 'stock-flag';
  }

  document.getElementById('pdp-colors').innerHTML = p.colors.map(c =>
    `<span class="size-chip ${c===PDPState.color?'selected':''}" data-color="${c}">${c}</span>`).join('');
  document.querySelectorAll('#pdp-colors .size-chip').forEach(chip => chip.addEventListener('click', () => {
    PDPState.color = chip.dataset.color; render();
  }));

  document.getElementById('pdp-sizes').innerHTML = p.sizes.map(s => {
    const st = stockFor(s);
    return `<span class="size-chip ${PDPState.size===s?'selected':''} ${st===0?'disabled':''}" data-size="${s}">${s}</span>`;
  }).join('');
  document.querySelectorAll('#pdp-sizes .size-chip').forEach(chip => chip.addEventListener('click', () => {
    if(chip.classList.contains('disabled')) return;
    PDPState.size = chip.dataset.size; render();
  }));

  document.getElementById('pdp-qty-val').textContent = PDPState.qty;
  document.getElementById('pdp-desc').textContent = p.description;
  document.getElementById('pdp-material').textContent = p.material;
  document.getElementById('pdp-sku').textContent = p.sku;

  const addBtn = document.getElementById('add-to-cart-btn');
  const buyBtn = document.getElementById('buy-now-btn');
  const disabled = totalStock === 0 || (PDPState.size && stockFor(PDPState.size) === 0);
  addBtn.disabled = disabled; buyBtn.disabled = disabled;
}

document.getElementById && document.addEventListener('DOMContentLoaded', () => {
  initPDP();
  document.getElementById('qty-minus')?.addEventListener('click', () => { PDPState.qty = Math.max(1, PDPState.qty-1); render(); });
  document.getElementById('qty-plus')?.addEventListener('click', () => { PDPState.qty = Math.min(10, PDPState.qty+1); render(); });

  document.getElementById('add-to-cart-btn')?.addEventListener('click', () => {
    if(!PDPState.size){ toast('Please select a size.', 'error'); return; }
    Cart.add(PDPState.product, PDPState.size, PDPState.color, PDPState.qty);
    toast('Added to cart', 'success');
  });
  document.getElementById('buy-now-btn')?.addEventListener('click', () => {
    if(!PDPState.size){ toast('Please select a size.', 'error'); return; }
    Cart.add(PDPState.product, PDPState.size, PDPState.color, PDPState.qty);
    window.location.href = 'checkout.html';
  });
  document.getElementById('size-guide-btn')?.addEventListener('click', () => {
    document.getElementById('size-guide-modal').classList.add('open');
  });
  document.getElementById('size-guide-close')?.addEventListener('click', () => {
    document.getElementById('size-guide-modal').classList.remove('open');
  });
});

function wireAccordion(){
  document.querySelectorAll('.accordion-item').forEach(item => {
    item.querySelector('.accordion-head').addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
      if(!wasOpen) item.classList.add('open');
      item.querySelectorAll('.accordion-body').forEach(b => {
        b.style.maxHeight = item.classList.contains('open') ? b.scrollHeight + 'px' : null;
      });
    });
  });
}

function renderRelated(product){
  const wrap = document.getElementById('related-grid');
  if(!wrap) return;
  const related = Products.all().filter(p => p.category === product.category && p.id !== product.id).slice(0,4);
  renderGrid(wrap, related.length ? related : Products.all().filter(p=>p.id!==product.id).slice(0,4));
}
