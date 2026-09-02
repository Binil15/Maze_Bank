import React, { useState, useEffect } from 'react';
import { getMyAccounts } from '../services/api';
import TransactionHistory from './TransactionHistory'; // --- 1. IMPORT IT ---

// We pass in { refreshTrigger } so the parent component can tell us when to re-fetch
const MyAccounts = ({ refreshTrigger }) => {
    const [accounts, setAccounts] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    
    // --- 2. ADD STATE TO TRACK WHICH HISTORY IS OPEN ---
    const [visibleHistoryId, setVisibleHistoryId] = useState(null);

    useEffect(() => {
        const fetchAccounts = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await getMyAccounts();
                setAccounts(res.data);
            } catch (err) {
                setError('Failed to fetch accounts.');
            }
            setLoading(false);
        };

        fetchAccounts();
        // Reset visible history when accounts are refreshed
        setVisibleHistoryId(null); 
    }, [refreshTrigger]);

    // --- 3. ADD A TOGGLE FUNCTION ---
    const toggleHistory = (accountId) => {
        if (visibleHistoryId === accountId) {
            setVisibleHistoryId(null); // Hide it
        } else {
            setVisibleHistoryId(accountId); // Show it
        }
    };

    return (
        <div className="component-container">
            <h3>My Accounts</h3>
            {loading && <p>Loading accounts...</p>}
            {error && <p className="message error">{error}</p>}
            
            {!loading && accounts.length === 0 && <p>You have no accounts.</p>}

            <ul className="account-list">
                {accounts.map(account => (
                    // --- 4. RENDER THE BUTTON AND THE COMPONENT ---
                    <li key={account.account_id} className="account-item">
                        <div className="account-item-header">
                            <div>
                                <strong>{account.account_type} Account</strong>
                                <p>Account Number: {account.account_number}</p>
                            </div>
                            <button 
                                className="history-button"
                                onClick={() => toggleHistory(account.account_id)}
                            >
                                {visibleHistoryId === account.account_id ? 'Hide' : 'View'} History
                            </button>
                        </div>
                        
                        <p className="balance">
                            Balance: ${parseFloat(account.balance).toFixed(2)}
                        </p>
                        
                        {/* Conditionally render the history component */}
                        {visibleHistoryId === account.account_id && (
                            <TransactionHistory accountId={account.account_id} />
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default MyAccounts;