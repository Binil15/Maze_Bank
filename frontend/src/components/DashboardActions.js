import React from 'react';
import { useNavigate } from 'react-router-dom';

const DashboardActions = () => {
    const navigate = useNavigate();

    return (
        <div className="component-container">
            <h3>Bank Actions</h3>
            <div className="action-buttons">
                <button 
                    className="action-button"
                    onClick={() => navigate('/loans')}
                >
                    Manage Loans
                </button>
            </div>
        </div>
    );
};

export default DashboardActions;