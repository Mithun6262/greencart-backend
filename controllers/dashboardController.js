const Order = require('../models/order');
const Product = require('../models/Product');
const User = require('../models/User');

// Dashboard Overview Stats
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments({ status: 'confirmed' });

    const totalRevenueAgg = await Order.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);

    const totalRevenue = totalRevenueAgg[0]?.total || 0;

    const outOfStock = await Product.countDocuments({ stock: 0 });
    const pendingDeliveries = await Order.countDocuments({ status: 'pending' });

    res.json({
      totalUsers,
      totalOrders,
      totalRevenue,
      outOfStock,
      pendingDeliveries
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

// Recent Orders (last 4)
const getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'confirmed' })
      .sort({ orderedAt: -1 })
      .limit(4)
      .populate('user', 'email');

    const formattedOrders = orders.map(order => ({
      id: order._id,
      userEmail: order.user?.email || 'Unknown',
      total: order.totalAmount,
      date: order.orderedAt,
      status: order.status
    }));

    res.json(formattedOrders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch recent orders' });
  }
};

// Low Stock Alerts
const getLowStockAlerts = async (req, res) => {
  try {
    const lowStockProducts = await Product.find({ stock: { $lte: 5 } }).select('name stock');
    res.json(lowStockProducts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stock alerts' });
  }
};

// Daily Sales Data
const getDailySalesData = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'confirmed' });

    const dailyMap = {};

    orders.forEach(order => {
      const date = new Date(order.orderedAt).toISOString().split('T')[0];

      if (!dailyMap[date]) {
        dailyMap[date] = { count: 0, total: 0 };
      }

      dailyMap[date].count += 1;
      dailyMap[date].total += order.totalAmount;
    });

    const result = Object.entries(dailyMap)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .map(([date, data]) => ({
        date,
        count: data.count,
        total: data.total,
      }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch daily sales data' });
  }
};

// Daily User Growth
const getDailyUserGrowth = async (req, res) => {
  try {
    const users = await User.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    res.json(users.map(d => ({ date: d._id, count: d.count })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user growth' });
  }
};

// Top Categories (for pie chart)
const getTopCategories = async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: 'confirmed' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'productDetails',
        },
      },
      { $unwind: '$productDetails' },
      {
        $group: {
          _id: '$productDetails.category',
          count: { $sum: '$items.quantity' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);
    res.json(result.map(item => ({ category: item._id, value: item.count })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to get top categories' });
  }
};

module.exports = {
  getDashboardStats,
  getRecentOrders,
  getLowStockAlerts,
  getDailySalesData,
  getDailyUserGrowth,
  getTopCategories
};
