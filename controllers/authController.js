const User = require('../models/User');
const jwt = require('jsonwebtoken');
const Order = require('../models/order'); // adjust path if needed

// SIGNUP
exports.signup = async (req, res) => {
  const { username, email, phone, password, confirmPassword } = req.body;

  if (!username || !email || !phone || !password || !confirmPassword) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const newUser = new User({ username, email, phone, password });
    await newUser.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Signup failed. Try again later.' });
  }
};

// LOGIN
exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    const user = await User.findOne({ username });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed. Try again later.' });
  }
};

// ✅ GET ALL USERS with totalOrders
exports.getAllUsers = async (req, res) => {
  try {
    const { username } = req.query;

    let query = {};
    if (username) {
      query.username = { $regex: username, $options: 'i' }; // case-insensitive
    }

    const users = await User.find(query).sort({ createdAt: -1 });

    // Fetch order counts per user
    const userIds = users.map(user => user._id);

    const orderCounts = await Order.aggregate([
      { $match: { user: { $in: userIds } } },
      { $group: { _id: "$user", count: { $sum: 1 } } }
    ]);

    const orderCountMap = {};
    orderCounts.forEach(({ _id, count }) => {
      orderCountMap[_id.toString()] = count;
    });

    // Attach totalOrders to each user object
    const usersWithOrderCount = users.map(user => ({
      ...user.toObject(),
      totalOrders: orderCountMap[user._id.toString()] || 0
    }));

    res.status(200).json(usersWithOrderCount);
  } catch (err) {
    console.error('getAllUsers error:', err);
    res.status(500).json({ message: 'Failed to fetch users. Try again later.' });
  }
};

// ✅ Delete user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ message: 'Server error' });
  }
};