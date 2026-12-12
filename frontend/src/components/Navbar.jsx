
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const Navbar = () => {
    const navigate = useNavigate();

    const token = sessionStorage.getItem('access_token');
    const role = sessionStorage.getItem('user_role');

    const handleLogout = () => {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('refresh_token');
        sessionStorage.removeItem('user_role');

        navigate('/login');
        window.location.reload();
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
            <div className="container">

                <Link className="navbar-brand fw-bold" to="/">
                    EventHub
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarContent"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarContent">
                    <ul className="navbar-nav ms-auto align-items-lg-center">

                        <li className="nav-item">
                            <Link className="nav-link" to="/">
                                Home
                            </Link>
                        </li>

                        {token && role === 'CUSTOMER' && (
                            <li className="nav-item">
                                <Link className="nav-link" to="/my-bookings">
                                    My Bookings
                                </Link>
                            </li>
                        )}

                        {token && role === 'ADMIN' && (
                            <li className="nav-item">
                                <Link className="nav-link" to="/admin-dashboard">
                                    Admin Dashboard
                                </Link>
                            </li>
                        )}

                        {!token ? (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/login">
                                        Login
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link className="btn btn-primary ms-lg-2" to="/register">
                                        Get Started
                                    </Link>
                                </li>
                            </>
                        ) : (
                            <li className="nav-item">
                                <button
                                    className="btn btn-danger ms-lg-2"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </li>
                        )}

                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
