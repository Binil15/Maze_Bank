import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api'; // Import the new api service

const LoginPage = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { username, password } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError(''); // Clear previous errors
        try {
            const res = await login({ username, password }); // Use the api service
            localStorage.setItem('token', res.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.msg || 'Login Failed');
        }
    };

    return (
        // New main container for the background
        <div className="auth-page-container">
            
            {/* New Header for the bank name/logo */}
            <div className="auth-header">
                <img src="/logo.png" alt="Maze Bank Logo" className="logo" />
                <div className="bank-name">
                    <span className="maze">MAZE</span>
                    <span className="bank">BANK</span>
                </div>
            </div>

            {/* Existing form container, now centered */}
            <div className="form-container">
                <h2>Login</h2>
                {error && <div className="message error">{error}</div>}
                <form onSubmit={onSubmit}>
                    <div>
                        <label htmlFor="username">Username</label>
                        <input 
                            type="text" 
                            id="username"
                            name="username" 
                            value={username} 
                            onChange={onChange} 
                            required 
                        />
                    </div>
                    <div>
                        <label htmlFor="password">Password</label>
                        <input 
                            type="password" 
                            id="password"
                            name="password" 
                            value={password} 
                            onChange={onChange} 
                            required 
                        />
                    </div>
                    <button type="submit">Login</button>
                </form>
                <p>Don't have an account? <Link to="/register">Register here</Link></p>
            </div>
        </div>
    );
};

export default LoginPage;