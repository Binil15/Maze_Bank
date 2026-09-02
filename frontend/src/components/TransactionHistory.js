import React, { useState, useEffect } from 'react';
import { getTransactions } from '../services/api';

// We pass in the accountId as a prop
const TransactionHistory = ({ accountId }) => {
    const [transactions, setTransactions] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            if (!accountId) return;
            
            setLoading(true);
            setError('');
            try {
                const res = await getTransactions(accountId);
                setTransactions(res.data);
            } catch (err) {
                setError('Failed to load transactions.');
            }
            setLoading(false);
        };

        fetchTransactions();
    }, [accountId]); // Re-fetch if the accountId prop ever changes

    if (loading) return <p>Loading history...</p>;
    if (error) return <p className="message error">{error}</p>;

    return (
        <div className="transaction-history">
            <h4>Transaction History</h4>
            {transactions.length === 0 ? (
                <p>No transactions found for this account.</p>
            ) : (
                <ul className="transaction-list">
                    {transactions.map(tx => {
                        // Check if *this* account was the sender
                        const isSender = tx.sender_account_id === accountId;
                        const style = { color: isSender ? '#c0392b' : '#27ae60' }; // Red for sent, Green for received
                        const prefix = isSender ? '-' : '+';
                        
                        // Show who the other party was
                        const otherPartyNumber = isSender 
                            ? tx.receiver_account_number 
                            : tx.sender_account_number;
                        
                        const description = isSender 
                            ? `To: ...${otherPartyNumber?.slice(-4)}` 
                            : `From: ...${otherPartyNumber?.slice(-4)}`;

                        return (
                            <li key={tx.transaction_id} className="transaction-item">
                                <div className="tx-left">
                                    <strong style={style}>{prefix}${parseFloat(tx.amount).toFixed(2)}</strong>
                                    <span>{description}</span>
                                </div>
                                <div className="tx-right">
                                    <span>{new Date(tx.date).toLocaleDateString()}</span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default TransactionHistory;