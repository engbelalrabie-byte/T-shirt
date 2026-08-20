# Meridian & Co. — Men's Fashion Store

A complete, runnable premium menswear e-commerce demo: storefront, cart,
multi-step checkout, order tracking, customer accounts, and a full admin
dashboard — all working out of the box with **no build step, no server,
and no account required**.

The storefront runs entirely in the browser: product, cart, order, and
user data live in `localStorage` (see `js/store.js`), which stands in
for a real database in this demo. An optional Express API scaffold is
included in `/backend` so the exact same data shapes can be swapped in
behind a real database, auth provider, payment gateway, and shipping
provider later — see **"Connecting real services"** below.

---

## 1. Requirements

- Any modern browser (Chrome, Firefox, Safari, Edge) — that's it, for the storefront.
- Optional, only if you want to run the backend scaffold: **Node.js 18+** and npm.

## 2. Installation

No installation is required to view the site — it's a static frontend.
If you'd like to serve it over `http://` instead of opening the file
directly (recommended, some browsers restrict `file://` pages), you have
two options:

```bash
# Option A — Python (already on most machines)
cd mens-fashion-store
python3 -m http.server 5500

# Option B — Node (via the included package.json)
cd mens-fashion-store
npm start
```

## 3. Dependencies

The frontend has **zero dependencies** — plain HTML, CSS, and
JavaScript, plus Google Fonts loaded via CDN in `css/style.css`.
The optional backend scaffold uses `express`, `cors`, and `dotenv`
(see `backend/package.json`).

## 4. How to start the development server

```bash
cd mens-fashion-store
npm start
# or: python3 -m http.server 5500
```

Then open **http://localhost:5500**.

## 5. How to open the website

- **Fastest:** double-click `index.html` to open it directly in your browser.
- **Recommended:** serve it as in step 4 and visit `http://localhost:5500`.

## 6. How to access the admin dashboard

Go to `http://localhost:5500/admin/` (or open `admin/index.html`
directly). Sign in with the demo credentials below — they're also
pre-filled on the login form for convenience.

```
Email:    admin@meridian.co
Password: admin123
```

These are **demo-only credentials for local testing**, defined in
`js/admin.js`. They are not read from an environment variable because
there is no server in this demo — see the security note in section 21
of the original brief and "Connecting real services" below for how
this must change in production.

## 7. How to add products

**As an admin:** Admin Dashboard → **Products** → **+ Add Product**.
Fill in name, SKU, category, price, colors, sizes, starting stock,
material, description, and one or more image URLs (comma-separated),
then **Save Product**. Products are stored in `localStorage` and will
immediately show up in the storefront shop grid.

**As a developer:** edit `data/products.json` (the source of truth)
and regenerate `js/products-data.js`, or just hand-edit
`js/products-data.js` directly — it's a plain JS array assigned to
`PRODUCTS`, embedded so the site works from `file://` without a fetch
call. Clear your browser's localStorage (or use a private window) to
re-seed from the updated file.

## 8. How to test checkout

1. Go to **Shop**, open any product, pick a size and color, **Add to Cart**.
2. Go to **Cart** → **Proceed to Checkout**.
3. Fill in customer info → delivery address → choose a payment method
   (Cash on Delivery, Card, or Digital Wallet — all are simulated) →
   review → **Place Order**.
4. You'll land on the confirmation page with a generated order number
   (e.g. `MF10255`) and a **Track My Order** button.

## 9. How to test order tracking

- From the confirmation page, click **Track My Order**, or go to
  **Track Order** in the nav and paste in the order number.
- Open the **Admin Dashboard → Orders**, click **Open** on that order,
  and change its status in the dropdown (Placed → Confirmed →
  Preparing → Shipped → In Transit → Out for Delivery → Delivered, or
  Cancelled / Returned / Refunded).
- Refresh the customer-facing tracking page — the timeline updates
  automatically, because both pages read from the same `mf_orders`
  record in `localStorage`.

## 10. Where real payment credentials should be added

- `.env.example` → copy to `backend/.env` and fill in `PAYMENT_API_KEY`
  / `PAYMENT_SECRET` from your chosen gateway (Stripe, Paymob, PayPal, etc).
- The checkout UI (`checkout.html` / `js/checkout.js`) already has a
  payment-method step with **Card** and **Digital Wallet** options
  clearly marked as simulated (`.pay-detail` text). Replace the mock
  `placeOrder()` flow in `js/checkout.js` with a call to your gateway's
  client SDK (e.g. Stripe Elements) before calling `Orders.create()`.
- On the backend, `backend/controllers/ordersController.js` is where
  you'd verify the payment server-side before persisting the order —
  never trust a "paid" flag sent from the client alone.

## 11. Where real shipping credentials should be added

- `.env.example` → `SHIPPING_API_KEY`.
- `js/store.js`'s `Orders.create()` and `backend/controllers/ordersController.js`
  both stub out a `shipment` object (`provider`, `trackingNumber`,
  `estimatedDelivery`). Replace the random tracking-number generator
  with a real call to your shipping provider's label/rate API, and
  store the returned tracking number and status webhooks in the same
  `shipment` shape so the tracking timeline keeps working unchanged.

---

## Demo admin credentials

```
URL:      /admin/
Email:    admin@meridian.co
Password: admin123
```

## Demo customer flow (quick tour)

1. **Browse** — Home → Shop → filter by category/color/size/price, search, sort.
2. **Product page** — pick size/color, see live stock status, add to cart or buy now.
3. **Cart** — adjust quantities, remove items, see subtotal/shipping/total update live.
4. **Checkout** — 4-step flow: customer info → delivery → payment → review → place order.
5. **Confirmation** — order number, estimated delivery, link to tracking.
6. **Tracking** — visual timeline (`tracking.html`), also reachable by pasting an order number.
7. **Account** — register/login (`register.html` / `login.html`), view order history (`orders.html`).
8. **Admin** — `/admin/` — dashboard KPIs and charts, product CRUD, categories,
   inventory by variant, order management with status updates, customer list.

## Project structure

```text
mens-fashion-store/
├── index.html            Home
├── shop.html              Shop (search, filter, sort)
├── product.html           Product detail
├── cart.html               Cart
├── checkout.html            Multi-step checkout
├── order-success.html        Order confirmation
├── tracking.html              Order tracking
├── login.html / register.html  Customer auth
├── account.html / orders.html  Customer account + order history
│
├── admin/
│   ├── index.html          Admin login
│   ├── dashboard.html        Overview + KPIs + charts
│   ├── products.html          Product list (edit/delete)
│   ├── add-product.html         Add/edit product form
│   ├── categories.html            Category management
│   ├── inventory.html               Stock by size/color
│   ├── orders.html                    Order management + status updates
│   └── customers.html                   Customer list
│
├── css/
│   ├── style.css           Design system + all storefront components
│   ├── responsive.css        Breakpoints (1180 / 900 / 600px)
│   └── admin.css               Admin console layout
│
├── js/
│   ├── products-data.js    Embedded product catalog (mirrors data/products.json)
│   ├── store.js              The "database" — localStorage-backed Products/Cart/Orders/Auth
│   ├── app.js                  Shared chrome: mobile menu, cart badge, newsletter
│   ├── products.js               Shop grid: search/filter/sort/pagination + home rails
│   ├── product-detail.js           Gallery, variants, stock, accordion, related products
│   ├── cart.js                       Cart page rendering
│   ├── checkout.js                     4-step checkout + order creation
│   ├── tracking.js                       Confirmation + tracking timeline
│   ├── auth.js                             Customer login/register/account/orders
│   └── admin.js                              Everything under /admin
│
├── data/
│   └── products.json       Source-of-truth catalog (12 sample products)
│
├── backend/                 Express API SCAFFOLD — optional, not required for the demo
│   ├── server.js
│   ├── routes/            products.js, orders.js, auth.js, categories.js
│   ├── controllers/       matching in-memory controllers, seeded from data/products.json
│   ├── models/             shape comments for Product/Order/User/Cart — swap for a real ORM
│   ├── middleware/           auth.js (JWT stub), errorHandler.js
│   └── package.json
│
├── .env.example
├── package.json
└── README.md
```

## Demo Mode — what's simulated

Everything is functional, but three things are explicitly simulated
rather than wired to real third parties, and labeled as such in the UI:

- **Payment** — no card is ever charged; Cash on Delivery, Card, and
  Digital Wallet all just record a `payment.method` on the order.
- **Shipping** — tracking numbers and carrier are placeholder values
  generated at order time.
- **Email/SMS notifications** — order confirmation is shown on-screen
  only; no email is actually sent.

## Connecting real services (without rebuilding)

The `js/store.js` file is the single seam between the UI and its data
source. Every page calls `Products.*`, `Cart.*`, `Orders.*`, `Auth.*` —
none of them talk to `localStorage` directly. To go from demo to
production:

1. Stand up a real database (Postgres recommended) using the shapes in
   `backend/models/*.js` as a starting point for your schema/ORM.
2. Implement the routes already scaffolded in `backend/routes/*.js` for real.
3. Replace the bodies of the functions in `js/store.js` with `fetch()`
   calls to those routes. No other file needs to change, because every
   page already calls through `store.js`.
4. Swap the demo admin credential check in `js/admin.js` for a real
   login call against `backend/routes/auth.js`, storing a JWT instead
   of a boolean flag.
5. Add real payment and shipping credentials per sections 10–11 above.

## Browser support & responsiveness

Tested layout breakpoints at 1180px, 900px, and 600px with dedicated
mobile layouts (not just a shrunk desktop view) for navigation, product
grids, product detail, cart, checkout, tracking, and the admin console.
