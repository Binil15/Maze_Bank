const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// --- Logic for Registration ---
exports.registerCustomer = async (req, res) => {
    const { username, password, first_name, last_name, email } = req.body;

    // Simple validation
    if (!username || !password || !first_name || !last_name || !email) {
        return res.status(400).json({ msg: 'Please enter all fields.' });
    }

    try {
        // 1. Check if user already exists
        let [users] = await pool.query("SELECT * FROM customers WHERE username = ? OR email = ?", [username, email]);
        if (users.length > 0) {
            return res.status(400).json({ msg: 'User with that username or email already exists.' });
        }

        // 2. Hash the password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // 3. Save new customer to database
        const [result] = await pool.query(
            "INSERT INTO customers (username, password_hash, first_name, last_name, email) VALUES (?, ?, ?, ?, ?)",
            [username, password_hash, first_name, last_name, email]
        );

        // 4. Create a default "Checking" account for the new user
        const customer_id = result.insertId;
        const account_number = Math.floor(10000000 + Math.random() * 90000000).toString(); // Random 8-digit
        
        await pool.query(
            "INSERT INTO accounts (customer_id, account_number, account_type, balance) VALUES (?, ?, 'Checking', 100.00)",
            [customer_id, account_number]
        );
        
        res.status(201).json({ msg: 'Customer registered. A Checking account was created with a $100 bonus.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// --- Logic for Login ---
exports.loginCustomer = async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1. Check if user exists
        let [users] = await pool.query("SELECT * FROM customers WHERE username = ?", [username]);
        if (users.length === 0) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        const customer = users[0];

        // 2. Compare submitted password with stored hashed password
        const isMatch = await bcrypt.compare(password, customer.password_hash);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        // 3. Create and send JWT token
        const payload = {
            customer: {
                id: customer.customer_id // This is the ONLY thing we put in the token
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '3h' }, // Token expires in 3 hours
            (err, token) => {
                if (err) throw err;
                res.json({ token }); // Send the token to the client
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// --- Logic for Getting User Data ---
exports.getCustomerData = async (req, res) => {
    try {
        // req.customer.id comes from the authMiddleware
        const [rows] = await pool.query("SELECT customer_id, username, first_name, last_name, email, created_at FROM customers WHERE customer_id = ?", [req.customer.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ msg: 'Customer not found.' });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};