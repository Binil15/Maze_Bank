const express = require('express');
const router = express.Router();
const { getTransactionsForAccount } = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');

// ALL routes in this file are protected
router.use(authMiddleware);

// @route   GET /api/transactions/:accountId
// @desc    Get all transactions for a specific account
router.get('/:accountId', getTransactionsForAccount);

module.exports = router;