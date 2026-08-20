/**
 * Categories controller — in-memory implementation (SCAFFOLD).
 */
const fs = require('fs');
const path = require('path');
const products = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/products.json'), 'utf-8'));
let categories = [...new Set(products.map(p => p.category))];

exports.list = (req, res) => res.json(categories);

exports.create = (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required.' });
  if (!categories.includes(name)) categories.push(name);
  res.status(201).json(categories);
};

exports.remove = (req, res) => {
  categories = categories.filter(c => c !== req.params.name);
  res.json(categories);
};
