const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true  
  },
  price: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    enum: ['kg', 'l', 'number'],
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Fruits', 'Vegetables', 'Dairy', 'Beverages', 'Bakery', 'Meat', 'Snacks'] 
  },
  image: {
    type: String,
    default: ''
  },
  stock: {
    type: Number,
    default: 1
  },
  discount: {
    type: Number,
    default: 0
  },
  topSelling: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
