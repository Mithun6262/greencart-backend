const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getRecentOrders,
  getLowStockAlerts,
  getDailySalesData,
  getDailyUserGrowth,
  getTopCategories
} = require('../controllers/dashboardController');

// Route: /api/dashboard
router.get('/stats', getDashboardStats);
router.get('/recent-orders', getRecentOrders);
router.get('/low-stock-alerts', getLowStockAlerts);
router.get('/daily-sales', getDailySalesData);
router.get('/user-growth', getDailyUserGrowth);
router.get('/top-categories', getTopCategories);

module.exports = router;
