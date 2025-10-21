const Product = require('../models/Product');

// Get all products or filtered by discount/topSelling
exports.getProducts = async (req, res) => {
  try {
    const { discount, topSelling, category } = req.query;
    let filter = {};

    if (discount === 'true') filter.discount = { $gt: 0 };
    if (topSelling === 'true') filter.topSelling = true;
    if (category) filter.category = category;

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error('❌ Error fetching products:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add a new product
exports.addProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      unit,
      category,
      image,
      stock,
      discount,
      topSelling
    } = req.body;

    if (!name || !price || !unit || !category) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existing = await Product.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ message: 'Product name already exists' });
    }

    const newProduct = new Product({
      name: name.trim(),
      price,
      unit,
      category,
      image,
      stock,
      discount: discount || 0,
      topSelling: topSelling || false
    });

    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error("❌ Error in addProduct:", err);
    res.status(500).json({ message: 'Failed to add product' });
  }
};


// Update product
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await Product.findByIdAndUpdate(id, updates, { new: true });
    if (!updated) return res.status(404).json({ message: 'Product not found' });

    res.json(updated);
  } catch (err) {
    console.error("❌ Update failed:", err);
    res.status(500).json({ message: 'Update failed' });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });

    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error("❌ Delete failed:", err);
    res.status(500).json({ message: 'Delete failed' });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const query = req.query.query;

    if (!query || query.trim() === '') {
      return res.status(400).json({ message: 'Missing search query' });
    }

    const cleanedQuery = query.trim().toLowerCase();

    // Fuzzy/normalized category mapping (handles typos too)
    const categoryMap = {
      vegetables: 'Vegetable',
      fruits: 'Fruits',
      dairy: 'Diary',           // mapped to Diary (your DB value)
      milk: 'Diary',
      meat: 'Meat',
      bakery: 'Bakery',
      snacks: 'Snacks',
      beverages: 'Beverages',
    };

    const normalizedCategory = categoryMap[cleanedQuery];

    let filter;

    if (normalizedCategory) {
      // Strict category match
      filter = { category: new RegExp(`^${normalizedCategory}$`, 'i') };
    } else {
      // General fallback to fuzzy name/category search
      filter = {
        $or: [
          { name: { $regex: cleanedQuery, $options: 'i' } },
          { category: { $regex: cleanedQuery, $options: 'i' } }
        ]
      };
    }

    const results = await Product.find(filter);

    if (results.length === 0) {
      console.log(`❌ No products matched for: ${cleanedQuery}`);
    }

    res.json(results);
  } catch (err) {
    console.error('❌ Search error:', err);
    res.status(500).json({ message: 'Search failed' });
  }
};
