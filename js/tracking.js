/* =========================================================
   tracking.js — runs on order-success.html and tracking.html
   ========================================================= */

function renderOrderSuccess(){
  const wrap = document.getElementById('confirm-root');
  if(!wrap) return;
  const order = Orders.get(qs('order'));
  if(!order){
    wrap.innerHTML = `<div class="empty-state"><h3>Order not found.</h3><p><a href="shop.html">Return to shop</a></p></div>`;
    return;
  }
  document.getElementById('order-number').textContent = order.id;
  document.getElementById('order-est').textContent = formatDate(order.shipment.estimatedDelivery);
  document.getElementById('order-total').textContent = money(order.total);
  document.getElementById('order-track-link').href = `tracking.html?order=${order.id}`;
  document.getElementById('order-items-count').textContent = order.items.reduce((a,i)=>a+i.qty,0);
}

const STATUS_STEPS = [
  { key:'placed', title:'Order Placed', desc:'We\'ve received your order.' },
  { key:'confirmed', title:'Order Confirmed', desc:'Payment verified and order confirmed.' },
  { key:'preparing', title:'Preparing', desc:'Your items are being picked and packed.' },
  { key:'shipped', title:'Shipped', desc:'Your package has left our warehouse.' },
  { key:'transit', title:'In Transit', desc:'On its way to your delivery address.' },
  { key:'out', title:'Out for Delivery', desc:'Arriving today.' },
  { key:'delivered', title:'Delivered', desc:'Package delivered.' }
];

function renderTracking(order){
  const box = document.getElementById('track-root');
  const banner = document.getElementById('track-banner');
  const specialStatuses = ['cancelled','returned','refunded'];

  banner.innerHTML = `
    <div class="order-id">ORDER #${order.id}</div>
    <h2>${STATUS_LABEL[order.status]}</h2>
    <p style="color:var(--stone); margin-top:6px; font-size:13px;">Estimated delivery ${formatDate(order.shipment.estimatedDelivery)} · Tracking ${order.shipment.trackingNumber}</p>`;

  if(specialStatuses.includes(order.status)){
    const entry = order.statusHistory.find(h => h.status === order.status);
    box.innerHTML = `
      <div class="timeline-item current">
        <div class="timeline-dot"></div>
        <div class="timeline-body">
          <h4>${STATUS_LABEL[order.status]}</h4>
          <p>${entry ? formatDate(entry.date) + ' · ' + formatTime(entry.date) : ''}</p>
          <p>${entry?.note || ''}</p>
        </div>
      </div>`;
    return;
  }

  const currentIdx = STATUS_FLOW.indexOf(order.status);
  box.innerHTML = STATUS_STEPS.map((step, i) => {
    const done = i < currentIdx;
    const current = i === currentIdx;
    const hist = order.statusHistory.find(h => h.status === step.key);
    return `
      <div class="timeline-item ${done?'done':''} ${current?'current':''}">
        <div class="timeline-dot"></div>
        <div class="timeline-body">
          <h4>${step.title}</h4>
          <p>${hist ? formatDate(hist.date) + ' · ' + formatTime(hist.date) : step.desc}</p>
        </div>
      </div>`;
  }).join('');
}

function initTrackingPage(){
  const lookupForm = document.getElementById('track-lookup-form');
  if(!lookupForm) return;
  const orderIdFromUrl = qs('order');
  if(orderIdFromUrl){
    document.getElementById('track-input').value = orderIdFromUrl;
    doLookup(orderIdFromUrl);
  }
  lookupForm.addEventListener('submit', e => {
    e.preventDefault();
    doLookup(document.getElementById('track-input').value.trim());
  });
}

function doLookup(id){
  const order = Orders.get(id);
  const banner = document.getElementById('track-banner');
  const box = document.getElementById('track-root');
  if(!order){
    banner.innerHTML = '';
    box.innerHTML = `<div class="empty-state"><h3>No order found for "${id}".</h3><p>Double-check the order number and try again.</p></div>`;
    return;
  }
  renderTracking(order);
}

document.addEventListener('DOMContentLoaded', () => {
  renderOrderSuccess();
  initTrackingPage();
});
