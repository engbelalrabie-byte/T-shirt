/**
 * server.js — Express entry point (SCAFFOLD).
 *
 * This backend is NOT required to run the demo — the frontend runs
 * entirely client-side against localStorage (see /js/store.js).
 * This scaffold exists so the project has a clean path to a real
 * database, auth, payments and shipping without restructuring the
 * frontend: swap the localStorage calls in js/store.js for fetch()
 * calls to these same route shapes.
 *
 * To actually run it:
 *   cd backend && npm install && npm run dev
 * It will start on http://localhost:4000 with in-memory data only,
 * since no real DATABASE_URL is configured (see .env.example).
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', mode: process.env.DATABASE_URL ? 'database' : 'in-memory-demo' }));

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Meridian & Co. API listening on http://localhost:${PORT}`));
