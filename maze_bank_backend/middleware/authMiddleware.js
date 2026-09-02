const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function(req, res, next) {
    // 1. Get the token from the request header
    // The frontend will send this as 'x-auth-token'
    const token = req.header('x-auth-token');

    // 2. Check if no token is provided
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied.' });
    }

    // 3. Verify the token
    try {
        // Decode the token using your secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Add the customer's info (from the token) to the request object
        // Now all protected routes will know who the user is
        req.customer = decoded.customer; 
        
        // Move on to the next function (the actual route logic)
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid.' });
    }
};