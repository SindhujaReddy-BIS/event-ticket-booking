
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaTicketAlt,
    FaStar,
    FaArrowRight
} from 'react-icons/fa';

import API from '../services/api';
import './Login.css';

const Login = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await API.post('auth/login/', formData);

            sessionStorage.setItem('access_token', response.data.access);
            sessionStorage.setItem('refresh_token', response.data.refresh);
            sessionStorage.setItem('user_email', response.data.email);
            sessionStorage.setItem('user_role', response.data.role);

            navigate('/');
            window.location.reload();

        } catch (error) {
            setError(
                error.response?.data?.error ||
                'Invalid email or password. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-wrapper">

                {/* LEFT PANEL */}
                <div className="login-visual">

                    <div className="login-visual-content">

                        <Link to="/" className="login-brand">
                            <FaTicketAlt />
                            <span>EventHub</span>
                        </Link>

                        <div className="login-welcome">
                            <span className="login-tag">
                                <FaStar /> EXPERIENCES THAT MATTER
                            </span>

                            <h1>
                                Your next
                                <br />
                                great experience
                                <br />
                                <span>starts here.</span>
                            </h1>

                            <p>
                                Discover exciting events, create unforgettable
                                memories and enjoy every moment.
                            </p>

                            <div className="login-visual-footer">
                                <div className="login-visual-icon">
                                    <FaTicketAlt />
                                </div>
                                <div>
                                    <strong>One account. Endless experiences.</strong>
                                    <small>Your journey begins with EventHub.</small>
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="login-decoration decoration-one"></div>
                    <div className="login-decoration decoration-two"></div>

                </div>

                {/* RIGHT PANEL */}
                <div className="login-form-panel">

                    <div className="login-form-container">

                        <div className="login-mobile-brand">
                            <FaTicketAlt />
                            EventHub
                        </div>

                        <div className="login-heading">
                            <span>WELCOME BACK</span>
                            <h2>Sign in to your account</h2>
                            <p>
                                Enter your details to continue your journey.
                            </p>
                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="login-input-group">
                                <label htmlFor="email">Email Address</label>

                                <div className="login-input-wrapper">
                                    <FaEnvelope />

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="login-input-group">
                                <label htmlFor="password">Password</label>

                                <div className="login-input-wrapper">
                                    <FaLock />

                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-submit-button"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="login-spinner"></span>
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <FaArrowRight />
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="login-register">
                            Don't have an account?
                            <Link to="/register"> Create Account</Link>
                        </div>

                        <div className="login-back-home">
                            <Link to="/">
                                ← Back to Home
                            </Link>
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Login;
