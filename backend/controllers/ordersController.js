/**
 * Orders controller — in-memory implementation (SCAFFOLD).
 * Mirrors the shape produced by js/store.js's Orders.create() on
 * the frontend, so the two can be swapped without touching UI code.
 */
let orders = [];
let seq = 10254;

const STATUS_FLOW = ['placed','confirmed','preparing','shipped','transit','out','delivered'];

exports.list = (req, res) => {
  const { status } = req.query;
  let list = orders;
  if (status) list = list.filter(o => o.status === status);
  res.json(list);
};

exports.get = (req, res) => {
  const order = orders.find(o => o.id.toLowerCase() === req.params.id.toLowerCase());
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
};

exports.create = (req, res) => {
  const { customer, address, items, payment } = req.body;
  if (!customer || !address || !items || !items.length) {
    return res.status(400).json({ error: 'customer, address and items are required.' });
  }
  const subtotal = items.reduce((a, i) => a + i.qty * i.price, 0);
  const shipping = subtotal >= 150 ? 0 : 9.95;
  seq += 1;
  const order = {
    id: 'MF' + seq,
    createdAt: new Date().toISOString(),
    customer, address, items,
    subtotal, shipping, total: subtotal + shipping,
    payment: { method: payment?.method || 'cod', status: payment?.method === 'cod' ? 'pending' : 'paid' },
    status: 'placed',
    statusHistory: [{ status: 'placed', date: new Date().toISOString(), note: 'Order placed by customer.' }],
    shipment: {
      provider: 'MeridianExpress',
      trackingNumber: 'TRK' + Math.floor(Math.random() * 900000 + 100000),
      estimatedDelivery: new Date(Date.now() + 5 * 86400000).toISOString()
    }
  };
  orders.unshift(order);
  // NOTE: a real implementation also decrements Product stock here,
  // inside a DB transaction, exactly like js/store.js does client-side.
  res.status(201).json(order);
};

exports.updateStatus = (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  const { status, note } = req.body;
  order.status = status;
  order.statusHistory.push({ status, date: new Date().toISOString(), note: note || status });
  res.json(order);
};
