const express = require('express');
const {
  createOrder,
  getOrders,
  getGuestOrders,
  getOrderById,
  updateOrderStatus,
  assignDeliveryman,
  getDashboardStats,
} = require('../controllers/orderController');
const { authenticateAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', createOrder);
router.get('/track/guest', getGuestOrders);
router.get('/stats/dashboard', authenticateAdmin, getDashboardStats);
router.get('/', authenticateAdmin, getOrders);
router.get('/:id', authenticateAdmin, getOrderById);
router.put('/:id/status', authenticateAdmin, updateOrderStatus);
router.put('/:id/deliveryman', authenticateAdmin, assignDeliveryman);

module.exports = router;
