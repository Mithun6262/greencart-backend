const express = require('express');
const router = express.Router();

const {
  checkoutOrder,
  getAllOrders,
  getUserOrderCount,
  getUserOrders,
  getConfirmedOrders
} = require('../controllers/orderController');

const { auth } = require('../middleware/authMiddleware'); // ✅ Corrected import

// Routes
router.post('/checkout', auth, checkoutOrder);
router.get('/all', auth, getAllOrders);
router.get('/user/:userId/count', auth, getUserOrderCount);
router.get('/user/:userId/orders', auth, getUserOrders);
router.get('/confirmed', auth, getConfirmedOrders);

module.exports = router;
