const pool = require('../db');

exports.getTransactionsForAccount = async (req, res) => {
    const { accountId } = req.params; // Get account ID from URL
    const customer_id = req.customer.id; // Get logged-in user from token

    try {
        // --- 1. Security Check: Verify this user OWNS this account ---
        const [ownerCheck] = await pool.query(
            "SELECT * FROM accounts WHERE account_id = ? AND customer_id = ?",
            [accountId, customer_id]
        );

        if (ownerCheck.length === 0) {
            // This user does not own this account, or it doesn't exist.
            return res.status(403).json({ msg: 'Authorization failed. You do not have access to this account.' });
        }

        // --- 2. Fetch Transactions ---
        // This query finds all transactions where the account is EITHER
        // the sender OR the receiver. It also joins to get the account numbers.
        const [transactions] = await pool.query(
            `
            SELECT 
                t.transaction_id,
                t.date, 
                t.amount,
                t.sender_account_id,
                t.receiver_account_id,
                sender.account_number AS sender_account_number,
                receiver.account_number AS receiver_account_number
            FROM transactions t
            LEFT JOIN accounts sender ON t.sender_account_id = sender.account_id
            LEFT JOIN accounts receiver ON t.receiver_account_id = receiver.account_id
            WHERE t.sender_account_id = ? OR t.receiver_account_id = ?
            ORDER BY t.date DESC
            LIMIT 20
            `,
            [accountId, accountId]
        );

        res.json(transactions);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};