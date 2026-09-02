const express = require('express');
const router = express.Router();
const { getMyAccounts, transferMoney } = require('../controllers/accountController');
const authMiddleware = require('../middleware/authMiddleware');

// ALL routes in this file are protected.
// The authMiddleware will run before any route in this file.
router.use(authMiddleware);

// @route   GET /api/accounts/my-accounts
// @desc    Get all accounts for the logged-in customer
router.get('/my-accounts', getMyAccounts);

// @route   POST /api/accounts/transfer
// @desc    Perform a money transfer
router.post('/transfer', transferMoney);

// You can add more routes here, e.g., for loans
// router.post('/apply-loan', applyForLoan);

module.exports = router;