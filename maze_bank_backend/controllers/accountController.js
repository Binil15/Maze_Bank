const pool = require('../db');

// --- Logic for getting a user's own accounts ---
exports.getMyAccounts = async (req, res) => {
    try {
        // req.customer.id comes from the authMiddleware
        const customer_id = req.customer.id;
        
        const [accounts] = await pool.query(
            "SELECT account_id, account_number, balance, account_type, opened_date FROM accounts WHERE customer_id = ?",
            [customer_id]
        );

        res.json(accounts);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// --- Logic for Transferring Money ---
exports.transferMoney = async (req, res) => {
    const { sender_account_id, receiver_account_number, amount } = req.body;
    const customer_id = req.customer.id; // Logged-in user's ID

    const parsedAmount = parseFloat(amount);

    // --- 1. Validation ---
    if (!sender_account_id || !receiver_account_number || !parsedAmount) {
        return res.status(400).json({ msg: 'Please provide all fields.' });
    }
    if (parsedAmount <= 0) {
        return res.status(400).json({ msg: 'Transfer amount must be positive.' });
    }

    let connection;
    try {
        // Get a connection from the pool to use for a transaction
        connection = await pool.getConnection();
        
        // --- 2. Start Database Transaction ---
        await connection.beginTransaction();

        // --- 3. Get Sender's Account (and lock the row for the transaction) ---
        // This is a CRITICAL security check.
        // It confirms the logged-in user (customer_id) OWNS the sender_account_id.
        const [senderRows] = await connection.query(
            "SELECT * FROM accounts WHERE account_id = ? AND customer_id = ? FOR UPDATE",
            [sender_account_id, customer_id]
        );

        if (senderRows.length === 0) {
            await connection.rollback();
            return res.status(403).json({ msg: 'Authorization failed. You do not own this account.' });
        }
        const senderAccount = senderRows[0];

        // --- 4. Check for sufficient funds ---
        if (senderAccount.balance < parsedAmount) {
            await connection.rollback();
            return res.status(400).json({ msg: 'Insufficient funds.' });
        }

        // --- 5. Get Receiver's Account (and lock the row) ---
        const [receiverRows] = await connection.query(
            "SELECT * FROM accounts WHERE account_number = ? FOR UPDATE",
            [receiver_account_number]
        );

        if (receiverRows.length === 0) {
            await connection.rollback();
            // This is the error you were seeing
            return res.status(404).json({ msg: 'Receiver account not found.' });
        }
        const receiverAccount = receiverRows[0];

        // --- 6. Prevent transferring to the exact same account ---
        if (senderAccount.account_id === receiverAccount.account_id) {
            await connection.rollback();
            return res.status(400).json({ msg: 'Cannot transfer to the same account.' });
        }

        // --- 7. Perform the Updates ---
        // Subtract from sender
        await connection.query(
            "UPDATE accounts SET balance = balance - ? WHERE account_id = ?",
            [parsedAmount, senderAccount.account_id]
        );
        // Add to receiver
        await connection.query(
            "UPDATE accounts SET balance = balance + ? WHERE account_id = ?",
            [parsedAmount, receiverAccount.account_id]
        );
        
        // --- 8. Log the transaction ---
        await connection.query(
            "INSERT INTO transactions (sender_account_id, receiver_account_id, amount) VALUES (?, ?, ?)",
            [senderAccount.account_id, receiverAccount.account_id, parsedAmount]
        );

        // --- 9. Commit all changes ---
        await connection.commit();
        
        res.json({ msg: 'Transfer successful' });

    } catch (err) {
        // If anything went wrong, roll back all changes
        if (connection) await connection.rollback();
        console.error(err.message);
        res.status(500).send('Server Error');
    } finally {
        // Always release the connection back to the pool
        if (connection) connection.release();
    }
};