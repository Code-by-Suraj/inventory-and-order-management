const express = require('express');
const { getDashboardStats, getOrders, createOrder, updateOrderStatus } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);
router.get('/stats', getDashboardStats);
router.route('/').get(getOrders).post(createOrder);
router.patch('/:id/status', updateOrderStatus);
module.exports = router;
