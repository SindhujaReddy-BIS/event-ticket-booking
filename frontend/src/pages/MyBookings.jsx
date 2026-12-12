import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FaTicketAlt,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaClock,
    FaArrowRight,
    FaTimesCircle,
    FaCheckCircle,
    FaReceipt
} from 'react-icons/fa';

import API from '../services/api';
import './MyBookings.css';

const MyBookings = () => {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancellingId, setCancellingId] = useState(null);

    const fetchBookings = async () => {
        try {
            setError('');

            const response = await API.get('bookings/me/');

            const data = response.data;

            setBookings(
                Array.isArray(data)
                    ? data
                    : data.results || []
            );

        } catch (error) {
            console.error(error);
            setError('Unable to load your bookings. Please login again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (bookingId) => {

        const confirmed = window.confirm(
            'Are you sure you want to cancel this booking?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setCancellingId(bookingId);

            const response = await API.post(
                `bookings/${bookingId}/cancel/`
            );

            window.alert(
                response.data.message || 'Booking cancelled successfully.'
            );

            await fetchBookings();

        } catch (error) {
            window.alert(
                error.response?.data?.error ||
                'Unable to cancel booking.'
            );
        } finally {
            setCancellingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatDateTime = (date) => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="bookings-loading">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p>Loading your bookings...</p>
            </div>
        );
    }

    return (
        <div className="my-bookings-page">

            <div className="bookings-hero">
                <div className="container">
                    <div className="bookings-hero-content">
                        <span className="bookings-eyebrow">
                            <FaTicketAlt /> YOUR EVENT JOURNEY
                        </span>

                        <h1>My Bookings</h1>

                        <p>
                            All your event tickets, together in one place.
                            Manage your bookings and get ready for amazing experiences.
                        </p>

                        <div className="booking-count">
                            <FaReceipt />
                            {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="container bookings-content">

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {!error && bookings.length === 0 && (
                    <div className="empty-bookings">

                        <div className="empty-bookings-icon">
                            <FaTicketAlt />
                        </div>

                        <h3>No bookings yet!</h3>

                        <p>
                            Your next unforgettable experience is waiting.
                            Explore our events and book your tickets today.
                        </p>

                        <Link to="/" className="explore-events-btn">
                            Explore Events <FaArrowRight />
                        </Link>

                    </div>
                )}

                <div className="row g-4">

                    {bookings.map((booking) => (

                        <div className="col-lg-6" key={booking.id}>

                            <div className="booking-card">

                                <div className="booking-card-top">

                                    <div className="booking-event-icon">
                                        <FaTicketAlt />
                                    </div>

                                    <span className={`booking-status ${
                                        booking.status === 'CONFIRMED'
                                            ? 'status-confirmed'
                                            : 'status-cancelled'
                                    }`}>
                                        {booking.status === 'CONFIRMED'
                                            ? <FaCheckCircle />
                                            : <FaTimesCircle />
                                        }
                                        {booking.status}
                                    </span>

                                </div>

                                <div className="booking-event-details">

                                    <span className="booking-label">
                                        EVENT BOOKING
                                    </span>

                                    <h4>
                                        {typeof booking.event === 'object'
                                            ? booking.event?.name
                                            : booking.event
                                        }
                                    </h4>

                                    <p className="booking-event-code">
                                        Event Code: {booking.event_code || 'N/A'}
                                    </p>

                                </div>

                                <div className="booking-ticket-details">

                                    <div className="ticket-detail">
                                        <FaTicketAlt />
                                        <div>
                                            <span>Tickets</span>
                                            <strong>{booking.tickets}</strong>
                                        </div>
                                    </div>

                                    <div className="ticket-detail">
                                        <FaReceipt />
                                        <div>
                                            <span>Total Amount</span>
                                            <strong>₹{booking.total_price}</strong>
                                        </div>
                                    </div>

                                </div>

                                <div className="booking-date-details">

                                    <div>
                                        <FaCalendarAlt />
                                        <span>
                                            Booked on: {formatDate(booking.booked_at)}
                                        </span>
                                    </div>

                                    <div>
                                        <FaClock />
                                        <span>
                                            {formatDateTime(booking.booked_at)}
                                        </span>
                                    </div>

                                </div>

                                <div className="booking-card-footer">

                                    {booking.status === 'CONFIRMED' ? (

                                        <button
                                            className="cancel-booking-btn"
                                            onClick={() => handleCancel(booking.id)}
                                            disabled={cancellingId === booking.id}
                                        >
                                            {cancellingId === booking.id
                                                ? 'Cancelling...'
                                                : <><FaTimesCircle /> Cancel Booking</>
                                            }
                                        </button>

                                    ) : (

                                        <div className="cancelled-message">
                                            <FaCheckCircle />
                                            This booking has been cancelled.
                                        </div>

                                    )}

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
};

export default MyBookings;