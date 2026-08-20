/* =========================================================
   store.js — the demo "database".
   Everything here reads/writes localStorage. Every function
   is named after what it represents (Orders.create, Cart.add…)
   so that swapping localStorage for real fetch() calls to
   /backend later means changing only the body of these
   functions, not any of the pages that call them.
   ========================================================= */

const LS = {
  products: 'mf_products',
  orders: 'mf_orders',
  users: 'mf_users',
  session: 'mf_session',
  adminSession: 'mf_admin_session',
  cart: 'mf_cart',
  orderSeq: 'mf_order_seq',
  categories: 'mf_categories'
};

function readJSON(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function writeJSON(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
function uid(prefix){ return prefix + '-' + Math.random().toString(36).slice(2,9); }

/* ---------------- bootstrap / seed ---------------- */
const DEMO_ADMIN = { email: 'admin@meridian.co', password: 'admin123' };

function seedIfEmpty(){
  if(!localStorage.getItem(LS.products)){
    writeJSON(LS.products, typeof PRODUCTS !== 'undefined' ? PRODUCTS : []);
  }
  if(!localStorage.getItem(LS.categories)){
    const cats = [...new Set((typeof PRODUCTS !== 'undefined' ? PRODUCTS : []).map(p => p.category))];
    writeJSON(LS.categories, cats);
  }
  if(!localStorage.getItem(LS.orders)) writeJSON(LS.orders, []);
  if(!localStorage.getItem(LS.users)) writeJSON(LS.users, []);
  if(!localStorage.getItem(LS.orderSeq)) writeJSON(LS.orderSeq, 10254);
}
seedIfEmpty();

/* ---------------- Products ---------------- */
const Products = {
  all(){ return readJSON(LS.products, []); },
  get(id){ return this.all().find(p => p.id === id); },
  save(product){
    const list = this.all();
    const idx = list.findIndex(p => p.id === product.id);
    if(idx >= 0) list[idx] = product; else list.unshift(product);
    writeJSON(LS.products, list);
    return product;
  },
  remove(id){
    writeJSON(LS.products, this.all().filter(p => p.id !== id));
  },
  categories(){ return readJSON(LS.categories, []); },
  addCategory(name){
    const cats = this.categories();
    if(!cats.includes(name)){ cats.push(name); writeJSON(LS.categories, cats); }
  },
  removeCategory(name){
    writeJSON(LS.categories, this.categories().filter(c => c !== name));
  },
  totalStock(p){
    return Object.values(p.stock || {}).reduce((a,b)=>a+b, 0);
  }
};

/* ---------------- Cart ---------------- */
const Cart = {
  get(){ return readJSON(LS.cart, []); },
  set(items){ writeJSON(LS.cart, items); document.dispatchEvent(new Event('cart:change')); },
  add(product, size, color, qty){
    const items = this.get();
    const existing = items.find(i => i.productId === product.id && i.size === size && i.color === color);
    if(existing){ existing.qty += qty; }
    else{
      items.push({
        lineId: uid('line'), productId: product.id, name: product.name, image: product.images[0],
        price: product.price, size, color, qty, sku: product.sku
      });
    }
    this.set(items);
  },
  updateQty(lineId, qty){
    const items = this.get().map(i => i.lineId === lineId ? {...i, qty: Math.max(1, qty)} : i);
    this.set(items);
  },
  remove(lineId){ this.set(this.get().filter(i => i.lineId !== lineId)); },
  clear(){ this.set([]); },
  count(){ return this.get().reduce((a,i)=>a+i.qty, 0); },
  subtotal(){ return this.get().reduce((a,i)=>a+i.qty*i.price, 0); },
  shipping(){ const sub = this.subtotal(); return sub === 0 || sub >= 150 ? 0 : 9.95; },
  total(){ return this.subtotal() + this.shipping(); }
};

/* ---------------- Auth (customer) ---------------- */
const Auth = {
  register({name,email,phone,password}){
    const users = readJSON(LS.users, []);
    if(users.some(u => u.email.toLowerCase() === email.toLowerCase())){
      throw new Error('An account with this email already exists.');
    }
    const user = { id: uid('usr'), name, email, phone, password, createdAt: new Date().toISOString(), addresses: [] };
    users.push(user);
    writeJSON(LS.users, users);
    writeJSON(LS.session, { userId: user.id });
    return user;
  },
  login(email, password){
    const users = readJSON(LS.users, []);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if(!user) throw new Error('Incorrect email or password.');
    writeJSON(LS.session, { userId: user.id });
    return user;
  },
  logout(){ localStorage.removeItem(LS.session); },
  currentUser(){
    const s = readJSON(LS.session, null);
    if(!s) return null;
    return readJSON(LS.users, []).find(u => u.id === s.userId) || null;
  },
  requireAuth(redirectTo){
    if(!this.currentUser()){ window.location.href = redirectTo || 'login.html'; }
  }
};

/* ---------------- Admin auth ---------------- */
const AdminAuth = {
  login(email, password){
    if(email.toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password){
      writeJSON(LS.adminSession, { email, at: Date.now() });
      return true;
    }
    throw new Error('Invalid admin credentials.');
  },
  logout(){ localStorage.removeItem(LS.adminSession); },
  isLoggedIn(){ return !!readJSON(LS.adminSession, null); },
  requireAuth(){
    if(!this.isLoggedIn()) window.location.href = 'index.html';
  }
};

/* ---------------- Orders ---------------- */
const STATUS_FLOW = ['placed','confirmed','preparing','shipped','transit','out','delivered'];
const STATUS_LABEL = {
  placed:'Order Placed', confirmed:'Order Confirmed', preparing:'Preparing',
  shipped:'Shipped', transit:'In Transit', out:'Out for Delivery', delivered:'Delivered',
  cancelled:'Cancelled', returned:'Returned', refunded:'Refunded'
};

const Orders = {
  all(){ return readJSON(LS.orders, []); },
  get(id){ return this.all().find(o => o.id.toLowerCase() === String(id).toLowerCase()); },
  nextNumber(){
    const seq = readJSON(LS.orderSeq, 10254) + 1;
    writeJSON(LS.orderSeq, seq);
    return 'MF' + seq;
  },
  create({customer, address, items, payment}){
    const subtotal = items.reduce((a,i)=>a + i.qty*i.price, 0);
    const shipping = subtotal >= 150 ? 0 : 9.95;
    const now = new Date();
    const order = {
      id: this.nextNumber(),
      createdAt: now.toISOString(),
      customer, address, items,
      subtotal, shipping, total: subtotal + shipping,
      payment: { method: payment.method, status: payment.method === 'cod' ? 'pending' : 'paid' },
      status: 'placed',
      statusHistory: [{ status:'placed', date: now.toISOString(), note:'Order placed by customer.' }],
      shipment: {
        provider: 'MeridianExpress',
        trackingNumber: 'TRK' + Math.floor(Math.random()*900000+100000),
        estimatedDelivery: new Date(now.getTime() + 5*86400000).toISOString(),
        history: []
      }
    };
    const list = this.all();
    list.unshift(order);
    writeJSON(LS.orders, list);

    // decrement stock (demo)
    const products = Products.all();
    items.forEach(it => {
      const p = products.find(pp => pp.id === it.productId);
      if(p && p.stock && p.stock[it.size] !== undefined){
        p.stock[it.size] = Math.max(0, p.stock[it.size] - it.qty);
      }
    });
    writeJSON(LS.products, products);

    return order;
  },
  updateStatus(id, status, note){
    const list = this.all();
    const order = list.find(o => o.id === id);
    if(!order) return null;
    order.status = status;
    order.statusHistory.push({ status, date: new Date().toISOString(), note: note || STATUS_LABEL[status] });
    writeJSON(LS.orders, list);
    return order;
  },
  byCustomerEmail(email){
    return this.all().filter(o => o.customer.email.toLowerCase() === email.toLowerCase());
  }
};

/* ---------------- Toast ---------------- */
function toast(message, type){
  let stack = document.querySelector('.toast-stack');
  if(!stack){
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function money(n){ return '$' + Number(n).toFixed(2); }
function formatDate(iso){
  return new Date(iso).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}
function formatTime(iso){
  return new Date(iso).toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit' });
}
