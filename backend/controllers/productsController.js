/**
 * Products controller — in-memory implementation (SCAFFOLD).
 * Seeded from /data/products.json so API responses match the
 * frontend's demo data exactly. Swap the array below for real
 * database queries once DATABASE_URL is configured.
 */
const fs = require('fs');
const path = require('path');

let products = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/products.json'), 'utf-8'));

exports.list = (req, res) => {
  const { category, q } = req.query;
  let list = products;
  if (category) list = list.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  if (q) list = list.filter(p => p.name.toLowerCase().includes(String(q).toLowerCase()));
  res.json(list);
};

exports.get = (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(product);
};

exports.create = (req, res) => {
  const product = { id: 'mf-' + Date.now(), ...req.body };
  products.unshift(product);
  res.status(201).json(product);
};

exports.update = (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found.' });
  products[idx] = { ...products[idx], ...req.body };
  res.json(products[idx]);
};

exports.remove = (req, res) => {
  const before = products.length;
  products = products.filter(p => p.id !== req.params.id);
  if (products.length === before) return res.status(404).json({ error: 'Product not found.' });
  res.status(204).send();
};
