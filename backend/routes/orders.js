const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ordersController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/', requireAuth, requireAdmin, ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', ctrl.create);
router.patch('/:id/status', requireAuth, requireAdmin, ctrl.updateStatus);

module.exports = router;
