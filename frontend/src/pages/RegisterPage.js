import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api'; // Import the new api service

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        username: '',
        password: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { first_name, last_name, email, username, password } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            const res = await register(formData); // Use the api service
            setMessage(res.data.msg);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.msg || 'Registration Failed');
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
                <h2>Register</h2>
                {error && <div className="message error">{error}</div>}
                {message && <div className="message success">{message}</div>}
                <form onSubmit={onSubmit}>
                    <div>
                        <label htmlFor="first_name">First Name</label>
                        <input type="text" id="first_name" name="first_name" value={first_name} onChange={onChange} required />
                    </div>
                    <div>
                        <label htmlFor="last_name">Last Name</label>
                        <input type="text" id="last_name" name="last_name" value={last_name} onChange={onChange} required />
                    </div>
                    <div>
                        <label htmlFor="email">Email</label>
                        <input type="email" id="email" name="email" value={email} onChange={onChange} required />
                    </div>
                    <div>
                        <label htmlFor="username">Username</label>
                        <input type="text" id="username" name="username" value={username} onChange={onChange} required />
                    </div>
                    <div>
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" name="password" value={password} onChange={onChange} required minLength="6" />
                    </div>
                    <button type="submit">Register</button>
                </form>
                <p>Already have an account? <Link to="/login">Login here</Link></p>
            </div>
        </div>
    );
};

export default RegisterPage;