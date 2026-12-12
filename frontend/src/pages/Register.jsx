
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    FaTicketAlt,
    FaStar,
    FaUser,
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaArrowRight
} from 'react-icons/fa';

import API from '../services/api';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        password2: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (formData.password !== formData.password2) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {
            await API.post('auth/register/', formData);

            setSuccess('Account created successfully! Redirecting to login...');

            setTimeout(() => {
                navigate('/login');
            }, 1500);

        } catch (error) {
            const responseData = error.response?.data;

            if (responseData) {
                const messages = Object.values(responseData).flat();
                setError(messages.join(' '));
            } else {
                setError('Unable to connect to the server. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            <div className="register-wrapper">

                {/* LEFT PANEL */}
                <div className="register-visual">

                    <div className="register-visual-content">

                        <Link to="/" className="register-brand">
                            <FaTicketAlt />
                            <span>EventHub</span>
                        </Link>

                        <div className="register-welcome">

                            <span className="register-tag">
                                <FaStar /> JOIN THE EXPERIENCE
                            </span>

                            <h1>
                                More events.
                                <br />
                                More memories.
                                <br />
                                <span>More moments.</span>
                            </h1>

                            <p>
                                Create your EventHub account and discover
                                exciting experiences waiting for you.
                            </p>

                            <div className="register-benefits">
                                <div>
                                    <span>01</span>
                                    <p>
                                        <strong>Discover events</strong>
                                        <small>Explore exciting experiences.</small>
                                    </p>
                                </div>

                                <div>
                                    <span>02</span>
                                    <p>
                                        <strong>Book with ease</strong>
                                        <small>Reserve your tickets in seconds.</small>
                                    </p>
                                </div>

                                <div>
                                    <span>03</span>
                                    <p>
                                        <strong>Make memories</strong>
                                        <small>Enjoy moments that matter.</small>
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="register-decoration register-decoration-one"></div>
                    <div className="register-decoration register-decoration-two"></div>

                </div>

                {/* RIGHT PANEL */}
                <div className="register-form-panel">

                    <div className="register-form-container">

                        <div className="register-mobile-brand">
                            <FaTicketAlt />
                            EventHub
                        </div>

                        <div className="register-heading">
                            <span>GET STARTED</span>
                            <h2>Create your account</h2>
                            <p>
                                Join EventHub and start exploring amazing events.
                            </p>
                        </div>

                        {error && (
                            <div className="register-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="register-success">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            {/* FIRST AND LAST NAME */}
                            <div className="register-name-row">

                                <div className="register-input-group">
                                    <label htmlFor="first_name">First Name</label>

                                    <div className="register-input-wrapper">
                                        <FaUser />
                                        <input
                                            id="first_name"
                                            type="text"
                                            name="first_name"
                                            placeholder="First name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            autoComplete="given-name"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="register-input-group">
                                    <label htmlFor="last_name">Last Name</label>

                                    <div className="register-input-wrapper">
                                        <FaUser />
                                        <input
                                            id="last_name"
                                            type="text"
                                            name="last_name"
                                            placeholder="Last name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            autoComplete="family-name"
                                            required
                                        />
                                    </div>
                                </div>

                            </div>

                            {/* EMAIL */}
                            <div className="register-input-group">
                                <label htmlFor="register-email">Email Address</label>

                                <div className="register-input-wrapper">
                                    <FaEnvelope />

                                    <input
                                        id="register-email"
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

                            {/* PASSWORD */}
                            <div className="register-input-group">
                                <label htmlFor="register-password">Password</label>

                                <div className="register-input-wrapper">
                                    <FaLock />

                                    <input
                                        id="register-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="register-password-toggle"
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

                            {/* CONFIRM PASSWORD */}
                            <div className="register-input-group">
                                <label htmlFor="confirm-password">
                                    Confirm Password
                                </label>

                                <div className="register-input-wrapper">
                                    <FaLock />

                                    <input
                                        id="confirm-password"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="password2"
                                        placeholder="Confirm your password"
                                        value={formData.password2}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="register-password-toggle"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                        aria-label={
                                            showConfirmPassword
                                                ? 'Hide confirm password'
                                                : 'Show confirm password'
                                        }
                                    >
                                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="register-submit-button"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="register-spinner"></span>
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <FaArrowRight />
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="register-login-link">
                            Already have an account?
                            <Link to="/login"> Sign In</Link>
                        </div>

                        <div className="register-back-home">
                            <Link to="/">← Back to Home</Link>
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Register;
