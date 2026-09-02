const express = require('express');
const router = express.Router();
const { applyForLoan, getMyLoans } = require('../controllers/loanController');
const authMiddleware = require('../middleware/authMiddleware');

// ALL routes in this file are protected
router.use(authMiddleware);

// @route   POST /api/loans/apply
// @desc    Apply for a new loan
router.post('/apply', applyForLoan);

// @route   GET /api/loans/my-loans
// @desc    Get all loans for the logged-in customer
router.get('/my-loans', getMyLoans);

module.exports = router;