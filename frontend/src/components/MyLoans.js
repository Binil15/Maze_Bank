import React, { useState, useEffect } from 'react';
import { getMyLoans } from '../services/api';

const MyLoans = ({ refreshTrigger }) => {
    const [loans, setLoans] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLoans = async () => {
            setLoading(true);
            setError(''); // Clear previous errors
            try {
                const res = await getMyLoans();
                setLoans(res.data);
            } catch (err) {
                // This error will now only show if something is truly wrong
                setError('Failed to fetch loans. Please try again.');
            }
            setLoading(false);
        };

        fetchLoans();
    }, [refreshTrigger]); // Re-run this effect when refreshTrigger changes

    const getStatusClass = (status) => {
        switch (status.toLowerCase()) {
            case 'approved': return 'status-approved';
            case 'pending': return 'status-pending';
            case 'rejected': return 'status-rejected';
            default: return '';
        }
    };

    if (loading) {
        return <p>Loading applied loans...</p>;
    }

    if (error) {
        return <p className="message error">{error}</p>;
    }

    if (loans.length === 0) {
        return <p>You have not applied for any loans.</p>;
    }
    
    return (
        <div className="table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Loan Name</th>
                        <th>Total to be Paid</th>
                        <th>Amount per Month</th>
                        <th>Date</th>
                        <th>Duration (Yrs)</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {loans.map(loan => (
                        <tr key={loan.loan_id}>
                            <td>{loan.loan_id}</td>
                            <td>{loan.loan_type} Loan</td>
                            {/* These fields come from the backend calculation */}
                            <td>${loan.total_to_be_paid}</td>
                            <td>${loan.amount_per_month}</td>
                            <td>{new Date(loan.applied_date).toLocaleDateString()}</td>
                            <td>{loan.duration_months / 12}</td>
                            <td>
                                <span className={`status-badge ${getStatusClass(loan.status)}`}>
                                    {loan.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MyLoans;