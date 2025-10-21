const Order = require('../models/order');

// ✅ Create new order
exports.checkoutOrder = async (req, res) => {
  try {
    const { items, totalAmount } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items to place order.' });
    }

    const newOrder = new Order({
      user: req.user.id,
      items,
      totalAmount,
      orderedAt: new Date()
    });

    await newOrder.save();
    res.status(201).json({ message: 'Order placed successfully', order: newOrder });
  } catch (error) {
    res.status(500).json({ message: 'Error placing order', error });
  }
};

// ✅ Get all orders (admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({});
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// ✅ Get order count for user
exports.getUserOrderCount = async (req, res) => {
  try {
    const count = await Order.countDocuments({ user: req.params.userId });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: 'Error counting orders', error: err });
  }
};

// ✅ Get all confirmed orders (admin)
exports.getConfirmedOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'username email');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch confirmed orders', error: err });
  }
};

// ✅ Get all orders by a specific user
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId });
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user orders', error: err });
  }
};
