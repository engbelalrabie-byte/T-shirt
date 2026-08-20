const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoriesController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/', ctrl.list);
router.post('/', requireAuth, requireAdmin, ctrl.create);
router.delete('/:name', requireAuth, requireAdmin, ctrl.remove);

module.exports = router;
