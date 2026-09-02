import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { applyForLoan } from '../services/api';
import MyLoans from '../components/MyLoans';
import Modal from '../components/Modal';

// --- Main Page Component ---
const LoansPage = () => {
    const navigate = useNavigate();
    
    const [showLoans, setShowLoans] = useState(false);

    // --- State for each loan form ---
    const [goldData, setGoldData] = useState({ weight: '', duration: 2 });
    const [housingData, setHousingData] = useState({ income: '', amount: '' });
    const [vehicleData, setVehicleData] = useState({ price: '', income: '', duration: 1 });

    // --- State for calculations ---
    const [goldCalcs, setGoldCalcs] = useState({ market: 0, si: 0, total: 0, monthly: 0 });
    const [housingCalcs, setHousingCalcs] = useState({ si: 0, total: 0, monthly: 0 });
    const [vehicleCalcs, setVehicleCalcs] = useState({ si: 0, total: 0, monthly: 0 });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [refreshLoans, setRefreshLoans] = useState(false);

    const clearMessages = () => { setError(''); setSuccess(''); };

    // --- Gold Loan ---
    const handleGoldChange = (e) => setGoldData({ ...goldData, [e.target.name]: e.target.value });
    const handleCalculateGold = () => {
        clearMessages();
        const { weight, duration } = goldData;
        if (!weight || !duration || duration < 2) {
            setError('Gold Loan: Please enter a valid weight and a duration of at least 2 years.');
            return;
        }
        const marketVal = parseFloat(weight) * 50;
        const P = marketVal, r = 0.12, t = parseInt(duration);
        const SI = P * r * t, total = P + SI, monthly = total / (t * 12);
        setGoldCalcs({ market: marketVal, si: SI, total: total, monthly: monthly });
    };
    const handleApplyGold = async () => {
        clearMessages();
        if (goldCalcs.total === 0) {
            setError('Gold Loan: Please calculate the values first.');
            return;
        }
        try {
            const res = await applyForLoan({
                loan_type: 'Gold',
                principal_amount: goldCalcs.market,
                duration_years: goldData.duration,
                // No income needed, so we don't send it
            });
            setSuccess(res.data.msg);
            setRefreshLoans(prev => !prev);
            setGoldData({ weight: '', duration: 2 });
            setGoldCalcs({ market: 0, si: 0, total: 0, monthly: 0 });
        } catch (err) {
            setError(err.response?.data?.msg || 'Gold Loan application failed.');
        }
    };

    // --- Housing Loan ---
    const handleHousingChange = (e) => setHousingData({ ...housingData, [e.target.name]: e.target.value });
    const handleCalculateHousing = () => {
        clearMessages();
        const { amount } = housingData;
        if (!amount || amount <= 0) {
            setError('Housing Loan: Please enter a valid loan amount.');
            return;
        }
        const P = parseFloat(amount), r = 0.08, t = 5;
        const SI = P * r * t, total = P + SI, monthly = total / (t * 12);
        setHousingCalcs({ si: SI, total: total, monthly: monthly });
    };
    const handleApplyHousing = async () => {
        clearMessages();
        if (housingCalcs.total === 0) {
            setError('Housing Loan: Please calculate the values first.');
            return;
        }
        if (!housingData.income || housingData.income <= 0) {
            setError('Housing Loan: Please enter your monthly income to apply.');
            return;
        }
        try {
            const res = await applyForLoan({
                loan_type: 'Housing',
                principal_amount: housingData.amount,
                income: housingData.income,
                // Duration is fixed on backend
            });
            setSuccess(res.data.msg);
            setRefreshLoans(prev => !prev);
            setHousingData({ income: '', amount: '' });
            setHousingCalcs({ si: 0, total: 0, monthly: 0 });
        } catch (err) {
            setError(err.response?.data?.msg || 'Housing Loan application failed.');
        }
    };

    // --- Vehicle Loan ---
    const handleVehicleChange = (e) => setVehicleData({ ...vehicleData, [e.target.name]: e.target.value });
    const handleCalculateVehicle = () => {
        clearMessages();
        const { price, duration } = vehicleData;
        if (!price || !duration || duration < 1 || price <= 0) {
            setError('Vehicle Loan: Please enter a valid price and duration of at least 1 year.');
            return;
        }
        const P = parseFloat(price), r = 0.05, t = parseInt(duration);
        const SI = P * r * t, total = P + SI, monthly = total / (t * 12);
        setVehicleCalcs({ si: SI, total: total, monthly: monthly });
    };
    const handleApplyVehicle = async () => {
        clearMessages();
        if (vehicleCalcs.total === 0) {
            setError('Vehicle Loan: Please calculate the values first.');
            return;
        }
        if (!vehicleData.income || vehicleData.income <= 0) {
            setError('Vehicle Loan: Please enter your annual income to apply.');
            return;
        }
        try {
            const res = await applyForLoan({
                loan_type: 'Vehicle',
                principal_amount: vehicleData.price,
                duration_years: vehicleData.duration,
                income: vehicleData.income,
            });
            setSuccess(res.data.msg);
            setRefreshLoans(prev => !prev);
            setVehicleData({ price: '', income: '', duration: 1 });
            setVehicleCalcs({ si: 0, total: 0, monthly: 0 });
        } catch (err) {
            setError(err.response?.data?.msg || 'Vehicle Loan application failed.');
        }
    };

    const goBack = () => navigate('/dashboard');

    return (
        <div className="dashboard-page"> 
            {/* --- Headers --- */}
            <div className="auth-header">
                <img src="/logo.png" alt="Maze Bank Logo" className="logo" />
                <div className="bank-name">
                    <span className="maze">MAZE</span>
                    <span className="bank">BANK</span>
                </div>
            </div>
            <div className="dashboard-user-info">
                <button onClick={() => setShowLoans(true)} className="back-button" style={{backgroundColor: '#17a2b8'}}>
                    Check Applied Loans
                </button>
                <button onClick={goBack} className="back-button">
                    &larr; Back to Dashboard
                </button>
            </div>

            {/* --- Main Content --- */}
            <main className="dashboard-content">
                {error && <div className="message error full-width">{error}</div>}
                {success && <div className="message success full-width">{success}</div>}
                
                <div className="loan-grid">
                    {/* --- Gold Loan Card --- */}
                    <div className="loan-card">
                        <h3>Gold Loan</h3>
                        <p>Interest Rate: 12% per annum</p>
                        <p>Market Value per gram: $50</p>
                        <div className="loan-form">
                            <label>Weight of Gold (grams):</label>
                            <input type="number" name="weight" value={goldData.weight} onChange={handleGoldChange} placeholder="Enter weight in grams" />
                            <label>Duration (years): (min 2)</label>
                            <input type="number" name="duration" value={goldData.duration} onChange={handleGoldChange} min="2" />
                            <div className="calc-results">
                                <p>Market Value: <span>${goldCalcs.market.toFixed(2)}</span></p>
                                <p>Simple Interest: <span>${goldCalcs.si.toFixed(2)}</span></p>
                                <p>Total Amount Payable: <span>${goldCalcs.total.toFixed(2)}</span></p>
                                <p>Amount per Month: <span>${goldCalcs.monthly.toFixed(2)}</span></p>
                            </div>
                            <div className="loan-buttons">
                                <button onClick={handleCalculateGold}>Calculate</button>
                                <button onClick={handleApplyGold} className="apply">Apply</button>
                            </div>
                        </div>
                    </div>
                    
                    {/* --- Housing Loan Card --- */}
                    <div className="loan-card">
                        <h3>Housing Loan</h3>
                        <p>Interest Rate: 8% per annum</p>
                        <p>Duration: 5 years (Fixed)</p>
                        <div className="loan-form">
                            <label>Monthly Income:</label>
                            <input type="number" name="income" value={housingData.income} onChange={handleHousingChange} placeholder="Enter monthly income" />
                            <label>Loan Amount Needed:</label>
                            <input type="number" name="amount" value={housingData.amount} onChange={handleHousingChange} placeholder="Enter loan amount" />
                            <div className="calc-results">
                                <p>Simple Interest: <span>${housingCalcs.si.toFixed(2)}</span></p>
                                <p>Total Amount Payable: <span>${housingCalcs.total.toFixed(2)}</span></p>
                                <p>Amount per Month: <span>${housingCalcs.monthly.toFixed(2)}</span></p>
                            </div>
                            <div className="loan-buttons">
                                <button onClick={handleCalculateHousing}>Calculate</button>
                                <button onClick={handleApplyHousing} className="apply">Apply</button>
                            </div>
                        </div>
                    </div>
                    
                    {/* --- Vehicle Loan Card --- */}
                    <div className="loan-card">
                        <h3>Vehicle Loan</h3>
                        <p>Interest Rate: 5% per annum</p>
                        <div className="loan-form">
                            <label>Price of Vehicle:</label>
                            <input type="number" name="price" value={vehicleData.price} onChange={handleVehicleChange} placeholder="Enter vehicle price" />
                            <label>Annual Income:</label>
                            <input type="number" name="income" value={vehicleData.income} onChange={handleVehicleChange} placeholder="Enter annual income" />
                            <label>Duration (years): (min 1)</label>
                            <input type="number" name="duration" value={vehicleData.duration} onChange={handleVehicleChange} min="1" />
                            <div className="calc-results">
                                <p>Simple Interest: <span>${vehicleCalcs.si.toFixed(2)}</span></p>
                                <p>Total Amount Payable: <span>${vehicleCalcs.total.toFixed(2)}</span></p>
                                <p>Amount per Month: <span>${vehicleCalcs.monthly.toFixed(2)}</span></p>
                            </div>
                            <div className="loan-buttons">
                                <button onClick={handleCalculateVehicle}>Calculate</button>
                                <button onClick={handleApplyVehicle} className="apply">Apply</button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* --- Modal --- */}
            <Modal title="My Loan Applications" show={showLoans} onClose={() => setShowLoans(false)}>
                <MyLoans refreshTrigger={refreshLoans} />
            </Modal>
        </div>
    );
};

export default LoansPage;