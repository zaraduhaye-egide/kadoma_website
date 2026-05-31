const express = require('express');
const {
  getDeliverymen,
  createDeliveryman,
  updateDeliveryman,
  deleteDeliveryman,
} = require('../controllers/deliverymanController');
const { authenticateAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateAdmin, getDeliverymen);
router.post('/', authenticateAdmin, createDeliveryman);
router.put('/:id', authenticateAdmin, updateDeliveryman);
router.delete('/:id', authenticateAdmin, deleteDeliveryman);

module.exports = router;
