const express = require('express');
const router = express.Router();
const { signup, login, getAllUsers, deleteUser } = require('../controllers/authController');

// Existing routes
router.post('/signup', signup);
router.post('/login', login);
router.get('/users', getAllUsers);

// ✅ NEW: Delete a user by ID
router.delete('/users/:id', deleteUser);

module.exports = router;
