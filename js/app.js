/* =========================================================
   app.js — runs on every storefront page. Header/footer chrome
   interactions that don't belong to any single feature file.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  refreshCartBadge();
  wireMobileMenu();
  wireNewsletter();
  wireAccountLink();
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
});
document.addEventListener('cart:change', refreshCartBadge);

function refreshCartBadge(){
  document.querySelectorAll('.cart-badge').forEach(el => {
    const n = Cart.count();
    el.textContent = n;
    el.style.display = n > 0 ? 'flex' : 'none';
  });
}

function wireMobileMenu(){
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');
  if(!toggle || !menu) return;
  toggle.addEventListener('click', () => menu.classList.add('open'));
  menu.querySelector('.close-btn')?.addEventListener('click', () => menu.classList.remove('open'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
}

function wireNewsletter(){
  document.querySelectorAll('.newsletter-row').forEach(row => {
    row.addEventListener('submit', e => e.preventDefault());
    const btn = row.querySelector('button');
    btn?.addEventListener('click', (e) => {
      e.preventDefault();
      const input = row.querySelector('input');
      if(!input.value || !input.value.includes('@')){ toast('Enter a valid email address.', 'error'); return; }
      toast('Subscribed — welcome to the list.', 'success');
      input.value = '';
    });
  });
}

function wireAccountLink(){
  const link = document.querySelector('[data-account-link]');
  if(!link) return;
  const user = Auth.currentUser();
  if(user){ link.setAttribute('href', 'account.html'); }
}

function qs(name){ return new URLSearchParams(window.location.search).get(name); }
