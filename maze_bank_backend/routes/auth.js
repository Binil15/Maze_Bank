const express = require('express');
const router = express.Router();
const { registerCustomer, loginCustomer, getCustomerData } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// --- Public Routes ---

// @route   POST /api/auth/register
// @desc    Register a new customer
router.post('/register', registerCustomer);

// @route   POST /api/auth/login
// @desc    Login a customer and get a token
router.post('/login', loginCustomer);

// --- Protected Route ---
// You must be logged in (with a valid token) to access this route

// @route   GET /api/auth/me
// @desc    Get the logged-in customer's data
// We add "authMiddleware" here. If the token is invalid, this route will be blocked.
router.get('/me', authMiddleware, getCustomerData);

module.exports = router;