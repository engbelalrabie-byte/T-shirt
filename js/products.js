/* =========================================================
   products.js — shop grid: search, filters, sort, load-more.
   Also renders featured/new-arrival/bestseller rails on Home.
   ========================================================= */

function productCard(p){
  const stockTotal = Products.totalStock(p);
  const onSale = p.compareAtPrice && p.compareAtPrice > p.price;
  const badges = [];
  if(p.tags?.includes('new')) badges.push('<span class="badge">New</span>');
  if(onSale) badges.push('<span class="badge sale">Sale</span>');
  if(stockTotal === 0) badges.push('<span class="badge out">Sold Out</span>');
  const hoverImg = p.images[1] || p.images[0];
  return `
    <a class="product-card" href="product.html?id=${p.id}">
      <div class="thumb">
        <div class="badges">${badges.join('')}</div>
        <img class="base-img" src="${p.images[0]}" alt="${p.name}" loading="lazy">
        <img class="hover-img" src="${hoverImg}" alt="" loading="lazy">
        <div class="quick-add">${stockTotal === 0 ? 'Sold Out' : 'View Product'}</div>
      </div>
      <div class="info">
        <div>
          <div class="name">${p.name}</div>
          <div class="cat">${p.category}</div>
        </div>
        <div class="price">
          ${onSale ? `<span class="compare">${money(p.compareAtPrice)}</span><span class="now">${money(p.price)}</span>` : money(p.price)}
        </div>
      </div>
    </a>`;
}

function renderGrid(container, list){
  if(!list.length){
    container.innerHTML = `<div class="empty-state"><h3>No products found.</h3><p>Try clearing a filter or searching a different term.</p></div>`;
    return;
  }
  container.innerHTML = list.map(productCard).join('');
}

/* ---------------- Home page rails ---------------- */
function initHomeRails(){
  const all = Products.all();
  const featured = document.getElementById('rail-featured');
  const arrivals = document.getElementById('rail-new');
  const bestsellers = document.getElementById('rail-best');
  if(featured) renderGrid(featured, all.slice(0,6));
  if(arrivals) renderGrid(arrivals, all.filter(p => p.tags?.includes('new')).slice(0,3).concat(all.slice(0,1)).slice(0,3));
  if(bestsellers) renderGrid(bestsellers, all.filter(p => p.tags?.includes('bestseller')).slice(0,3));
}

/* ---------------- Shop page ---------------- */
const ShopState = { search:'', categories:[], colors:[], sizes:[], maxPrice:200, sort:'featured', page:1, perPage:9 };

function initShop(){
  const grid = document.getElementById('shop-grid');
  if(!grid) return;
  const all = Products.all();

  const urlCat = qs('category');
  if(urlCat) ShopState.categories = [urlCat];
  const urlSearch = qs('q');
  if(urlSearch) ShopState.search = urlSearch;

  buildFilterUI(all);

  document.getElementById('shop-search')?.addEventListener('input', e => { ShopState.search = e.target.value; ShopState.page = 1; apply(); });
  document.getElementById('sort-select')?.addEventListener('change', e => { ShopState.sort = e.target.value; apply(); });
  document.getElementById('price-max')?.addEventListener('input', e => {
    ShopState.maxPrice = Number(e.target.value);
    document.getElementById('price-max-label').textContent = money(ShopState.maxPrice);
    ShopState.page = 1; apply();
  });
  document.getElementById('load-more-btn')?.addEventListener('click', () => { ShopState.page++; apply(true); });
  document.getElementById('clear-filters')?.addEventListener('click', () => {
    ShopState.search=''; ShopState.categories=[]; ShopState.colors=[]; ShopState.sizes=[]; ShopState.maxPrice=200; ShopState.page=1;
    document.getElementById('shop-search').value='';
    document.querySelectorAll('.filter-option input, .swatch, .size-chip').forEach(el => {
      if(el.classList) el.classList.remove('selected');
      if(el.checked !== undefined) el.checked = false;
    });
    apply();
  });

  apply();
}

function buildFilterUI(all){
  const catBox = document.getElementById('filter-categories');
  const colorBox = document.getElementById('filter-colors');
  const sizeBox = document.getElementById('filter-sizes');
  if(catBox){
    const cats = Products.categories();
    catBox.innerHTML = cats.map(c => `
      <label class="filter-option">
        <input type="checkbox" value="${c}" ${ShopState.categories.includes(c) ? 'checked' : ''}> ${c}
      </label>`).join('');
    catBox.querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => {
      ShopState.categories = [...catBox.querySelectorAll('input:checked')].map(i => i.value);
      ShopState.page = 1; apply();
    }));
  }
  if(colorBox){
    const colors = [...new Set(all.flatMap(p => p.colors))];
    const swatchMap = { Black:'#15130F', White:'#fff', 'Off-White':'#EEECE5', Charcoal:'#262319', Beige:'#D8C6A8', Sand:'#D9C7A3',
      Navy:'#1E2A44', Olive:'#5B5B3C', 'Light Blue':'#AFC7D6', Sage:'#94A08A', Khaki:'#B9A97C', Indigo:'#33415C',
      'Washed Grey':'#9C9C94', 'Heather Grey':'#A9A9A2', Brown:'#5A3A28' };
    colorBox.innerHTML = colors.map(c => `<span class="swatch" data-color="${c}" title="${c}" style="background:${swatchMap[c]||'#ccc'}"></span>`).join('');
    colorBox.querySelectorAll('.swatch').forEach(sw => sw.addEventListener('click', () => {
      sw.classList.toggle('selected');
      ShopState.colors = [...colorBox.querySelectorAll('.selected')].map(s => s.dataset.color);
      ShopState.page = 1; apply();
    }));
  }
  if(sizeBox){
    const sizes = [...new Set(all.flatMap(p => p.sizes))];
    const order = ['XS','S','M','L','XL','XXL','30','32','34','36','38'];
    sizes.sort((a,b) => order.indexOf(a) - order.indexOf(b));
    sizeBox.innerHTML = sizes.map(s => `<span class="size-chip" data-size="${s}">${s}</span>`).join('');
    sizeBox.querySelectorAll('.size-chip').forEach(chip => chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
      ShopState.sizes = [...sizeBox.querySelectorAll('.selected')].map(s => s.dataset.size);
      ShopState.page = 1; apply();
    }));
  }
}

function apply(){
  const all = Products.all();
  let list = all.filter(p => {
    if(ShopState.search && !p.name.toLowerCase().includes(ShopState.search.toLowerCase()) && !p.category.toLowerCase().includes(ShopState.search.toLowerCase())) return false;
    if(ShopState.categories.length && !ShopState.categories.includes(p.category)) return false;
    if(ShopState.colors.length && !p.colors.some(c => ShopState.colors.includes(c))) return false;
    if(ShopState.sizes.length && !p.sizes.some(s => ShopState.sizes.includes(s))) return false;
    if(p.price > ShopState.maxPrice) return false;
    return true;
  });

  switch(ShopState.sort){
    case 'price-asc': list.sort((a,b)=>a.price-b.price); break;
    case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
    case 'name-asc': list.sort((a,b)=>a.name.localeCompare(b.name)); break;
    case 'newest': list = list.filter(p=>p.tags?.includes('new')).concat(list.filter(p=>!p.tags?.includes('new'))); break;
    default: break;
  }

  const grid = document.getElementById('shop-grid');
  const countEl = document.getElementById('result-count');
  const visible = list.slice(0, ShopState.page * ShopState.perPage);
  renderGrid(grid, visible);
  if(countEl) countEl.textContent = `${list.length} product${list.length!==1?'s':''}`;
  const loadMoreWrap = document.getElementById('load-more-wrap');
  if(loadMoreWrap) loadMoreWrap.style.display = visible.length < list.length ? 'block' : 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  initHomeRails();
  initShop();
});
