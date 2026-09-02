import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyData } from '../services/api';
import MyAccounts from '../components/MyAccounts';
import TransferMoney from '../components/TransferMoney';
import DashboardActions from '../components/DashboardActions'; // 1. Import new component

const DashboardPage = () => {
    const [customer, setCustomer] = useState(null);
    const [error, setError] = useState('');
    const [refreshAccounts, setRefreshAccounts] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCustomerData = async () => {
            try {
                const res = await getMyData();
                setCustomer(res.data);
            } catch (err) {
                setError('Failed to fetch user data. Please log in again.');
                localStorage.removeItem('token'); 
                navigate('/login');
            }
        };

        fetchCustomerData();
    }, [navigate]);

    const onLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const handleTransferSuccess = () => {
        setRefreshAccounts(prev => !prev);
    };

    if (error) return <p className="message error">{error}</p>;
    if (!customer) return <p>Loading dashboard...</p>;

    return (
        <div className="dashboard-page">
            <div className="auth-header">
                <img src="/logo.png" alt="Maze Bank Logo" className="logo" />
                <div className="bank-name">
                    <span className="maze">MAZE</span>
                    <span className="bank">BANK</span>
                </div>
            </div>
            <div className="dashboard-user-info">
                <span>Welcome, {customer.first_name}!</span>
                <button onClick={onLogout} className="logout-button">Logout</button>
            </div>
            <main className="dashboard-content">
                <MyAccounts refreshTrigger={refreshAccounts} />
                <TransferMoney onTransferSuccess={handleTransferSuccess} />
                
                {/* 2. Replace loan components with the new action button component */}
                <DashboardActions />
            </main>
        </div>
    );
};

export default DashboardPage;