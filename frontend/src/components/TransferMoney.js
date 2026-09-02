import React, { useState, useEffect } from 'react';
import { transferMoney, getMyAccounts } from '../services/api';

// We pass in { onTransferSuccess } so we can tell the parent (Dashboard)
// that it needs to refresh the account list.
const TransferMoney = ({ onTransferSuccess }) => {
    const [myAccounts, setMyAccounts] = useState([]);
    const [formData, setFormData] = useState({
        sender_account_id: '',
        receiver_account_number: '',
        amount: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { sender_account_id, receiver_account_number, amount } = formData;

    // Fetch the user's accounts to populate the "From" dropdown
    useEffect(() => {
        const fetchMyAccounts = async () => {
            try {
                const res = await getMyAccounts();
                setMyAccounts(res.data);
                // Set default sender to the first account, if it exists
                if (res.data.length > 0) {
                    setFormData(prev => ({ ...prev, sender_account_id: res.data[0].account_id }));
                }
            } catch (err) {
                setError('Could not load your accounts for transfer.');
            }
        };
        fetchMyAccounts();
    }, []);

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (parseFloat(amount) <= 0) {
            setError('Amount must be positive.');
            return;
        }

        try {
            const res = await transferMoney(formData);
            setSuccess(res.data.msg || 'Transfer successful!');
            
            // Clear the form
            setFormData(prev => ({
                ...prev,
                receiver_account_number: '',
                amount: ''
            }));
            
            // Tell the parent (DashboardPage) that we are done
            onTransferSuccess();

        } catch (err) {
            setError(err.response?.data?.msg || 'Transfer failed.');
        }
    };

    return (
        <div className="component-container">
            <h3>Transfer Money</h3>
            {error && <div className="message error">{error}</div>}
            {success && <div className="message success">{success}</div>}
            <form onSubmit={onSubmit} className="form-container" style={{maxWidth: 'none', padding: 0}}>
                <div>
                    <label htmlFor="sender_account_id">From Account</label>
                    <select 
                        id="sender_account_id" 
                        name="sender_account_id" 
                        value={sender_account_id} 
                        onChange={onChange}
                        required
                        style={{width: '100%', padding: '10px'}}
                    >
                        <option value="" disabled>Select your account</option>
                        {myAccounts.map(acc => (
                            <option key={acc.account_id} value={acc.account_id}>
                                {acc.account_type} (...{acc.account_number.slice(-4)}) - ${parseFloat(acc.balance).toFixed(2)}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="receiver_account_number">To Account Number</label>
                    <input
                        type="text"
                        id="receiver_account_number"
                        name="receiver_account_number"
                        placeholder="Enter receiver's account number"
                        value={receiver_account_number}
                        onChange={onChange}
                        required
                    />
                </div>
                
                <div>
                    <label htmlFor="amount">Amount ($)</label>
                    <input
                        type="number"
                        id="amount"
                        name="amount"
                        placeholder="0.00"
                        value={amount}
                        onChange={onChange}
                        step="0.01"
                        min="0.01"
                        required
                    />
                </div>

                <button type="submit">Submit Transfer</button>
            </form>
        </div>
    );
};

export default TransferMoney;