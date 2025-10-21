const express = require('express');
const router = express.Router();

const {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
} = require('../controllers/productController');

const { auth } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getProducts);
router.get('/search', searchProducts);

// Authenticated routes
router.post('/', auth, addProduct);
router.put('/:id', auth, updateProduct);
router.delete('/:id', auth, deleteProduct);

module.exports = router;
