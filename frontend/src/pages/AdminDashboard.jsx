
import React, { useEffect, useState } from 'react';
import {
    FaCalendarAlt,
    FaTicketAlt,
    FaUsers,
    FaPlus,
    FaEdit,
    FaTrash,
    FaChair,
    FaMapMarkerAlt,
    FaClock,
    FaSave,
    FaTimes,
    FaChartBar
} from 'react-icons/fa';

import API from '../services/api';
import './AdminDashboard.css';

const initialFormData = {
    event_code: '',
    name: '',
    venue: '',
    category: 'MUSIC',
    event_date: '',
    ticket_price: '',
    total_seats: '',
    available_seats: ''
};

const AdminDashboard = () => {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [editingEventId, setEditingEventId] = useState(null);
    const [addingSeatsEventId, setAddingSeatsEventId] = useState(null);
    const [additionalSeats, setAdditionalSeats] = useState('');

    const [saving, setSaving] = useState(false);
    const [deletingEventId, setDeletingEventId] = useState(null);

    const [formData, setFormData] = useState(initialFormData);

    // Fetch events
    const fetchEvents = async () => {
        try {
            const response = await API.get('events/');

            const data = response.data;

            setEvents(
                Array.isArray(data)
                    ? data
                    : data.results || []
            );

        } catch (error) {
            console.error(error);
            setError('Unable to load events.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    // Reset form
    const resetForm = () => {
        setFormData({ ...initialFormData });
        setEditingEventId(null);
    };

    // Convert event date to local datetime input format
    const toLocalDateTime = (date) => {
        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return '';
        }

        const offset = parsedDate.getTimezoneOffset() * 60000;

        return new Date(parsedDate.getTime() - offset)
            .toISOString()
            .slice(0, 16);
    };

    // Handle form changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Display backend validation errors
    const getErrorMessage = (error, fallback) => {
        const errorData = error.response?.data;

        if (!errorData) {
            return fallback;
        }

        if (typeof errorData === 'string') {
            return errorData;
        }

        if (errorData.error) {
            return errorData.error;
        }

        if (errorData.detail) {
            return errorData.detail;
        }

        return Object.entries(errorData)
            .map(([field, messages]) => {
                const message = Array.isArray(messages)
                    ? messages.join(', ')
                    : typeof messages === 'object'
                        ? JSON.stringify(messages)
                        : messages;

                return `${field}: ${message}`;
            })
            .join(' | ') || fallback;
    };

    // Create or update event
    const handleCreate = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (
            !Number.isFinite(Number(formData.ticket_price)) ||
            Number(formData.ticket_price) <= 0
        ) {
            setError('Ticket price must be greater than zero.');
            return;
        }

        if (
            !Number.isInteger(Number(formData.total_seats)) ||
            Number(formData.total_seats) < 1
        ) {
            setError('Total seats must be at least 1.');
            return;
        }

        if (
            !Number.isInteger(Number(formData.available_seats)) ||
            Number(formData.available_seats) < 0
        ) {
            setError('Available seats must be zero or greater.');
            return;
        }

        if (
            Number(formData.available_seats) >
            Number(formData.total_seats)
        ) {
            setError('Available seats cannot exceed total seats.');
            return;
        }

        try {
            setSaving(true);

            const eventData = {
                ...formData,
                event_date: new Date(formData.event_date).toISOString(),
                ticket_price: Number(formData.ticket_price),
                total_seats: Number(formData.total_seats),
                available_seats: Number(formData.available_seats)
            };

            if (editingEventId !== null) {
                await API.put(
                    `events/${editingEventId}/`,
                    eventData
                );

                setSuccess('Event updated successfully!');
            } else {
                await API.post('events/', eventData);

                setSuccess('Event created successfully!');
            }

            resetForm();
            await fetchEvents();

        } catch (error) {
            setError(
                getErrorMessage(
                    error,
                    'Unable to create or update event.'
                )
            );
        } finally {
            setSaving(false);
        }
    };

    // Edit event
    const handleEdit = (event) => {
        setEditingEventId(event.id);

        setFormData({
            event_code: event.event_code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            event_date: toLocalDateTime(event.event_date),
            ticket_price: event.ticket_price,
            total_seats: event.total_seats,
            available_seats: event.available_seats
        });

        setError('');
        setSuccess('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Add seats
    const handleAddSeats = async (eventId) => {
        const seats = Number(additionalSeats);

        if (!Number.isInteger(seats) || seats <= 0) {
            setError('Please enter a valid number of seats.');
            setSuccess('');
            return;
        }

        try {
            setError('');
            setSuccess('');

            await API.post(`events/${eventId}/add-seats/`, {
                seats: seats
            });

            setSuccess(`${seats} seats added successfully!`);

            setAddingSeatsEventId(null);
            setAdditionalSeats('');

            await fetchEvents();

        } catch (error) {
            setError(
                getErrorMessage(error, 'Unable to add seats.')
            );
        }
    };

    // Delete event
    const handleDelete = async (eventId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this event?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingEventId(eventId);
            setError('');
            setSuccess('');

            await API.delete(`events/${eventId}/`);

            setSuccess('Event deleted successfully!');

            if (editingEventId === eventId) {
                resetForm();
            }

            await fetchEvents();

        } catch (error) {
            setError(
                getErrorMessage(error, 'Unable to delete event.')
            );
        } finally {
            setDeletingEventId(null);
        }
    };

    // Format event date
    const formatDate = (date) => {
        if (!date) return 'N/A';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'N/A';
        }

        return parsedDate.toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Dashboard statistics
    const totalEvents = events.length;

    const totalSeats = events.reduce(
        (total, event) => total + Number(event.total_seats || 0),
        0
    );

    const availableSeats = events.reduce(
        (total, event) => total + Number(event.available_seats || 0),
        0
    );

    return (
        <div className="admin-dashboard-page">

            {/* Dashboard Header */}
            <div className="admin-hero">
                <div className="container">

                    <div className="admin-hero-content">

                        <span className="admin-eyebrow">
                            <FaChartBar /> EVENTHUB MANAGEMENT
                        </span>

                        <h1>Admin Dashboard</h1>

                        <p>
                            Manage your events, monitor ticket availability
                            and keep everything running smoothly.
                        </p>

                    </div>

                </div>
            </div>

            <div className="container admin-main-content">

                {/* Alerts */}
                {error && (
                    <div className="alert alert-danger admin-alert">
                        {error}
                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setError('')}
                        />
                    </div>
                )}

                {success && (
                    <div className="alert alert-success admin-alert">
                        {success}
                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setSuccess('')}
                        />
                    </div>
                )}

                {/* Statistics */}
                <div className="row g-4 admin-stats-row">

                    <div className="col-md-4">
                        <div className="admin-stat-card">
                            <div className="admin-stat-icon purple">
                                <FaCalendarAlt />
                            </div>

                            <div>
                                <span>Total Events</span>
                                <h3>{totalEvents}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="admin-stat-card">
                            <div className="admin-stat-icon blue">
                                <FaTicketAlt />
                            </div>

                            <div>
                                <span>Total Seats</span>
                                <h3>{totalSeats}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="admin-stat-card">
                            <div className="admin-stat-icon green">
                                <FaUsers />
                            </div>

                            <div>
                                <span>Available Seats</span>
                                <h3>{availableSeats}</h3>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Create / Edit Event */}
                <div className="admin-section-card">

                    <div className="admin-section-heading">

                        <div>
                            <span className="admin-section-label">
                                EVENT MANAGEMENT
                            </span>

                            <h3>
                                {editingEventId !== null
                                    ? 'Edit Event'
                                    : 'Create New Event'
                                }
                            </h3>

                            <p>
                                {editingEventId !== null
                                    ? 'Update the details of your event.'
                                    : 'Fill in the details to publish a new event.'
                                }
                            </p>
                        </div>

                        <div className="admin-heading-icon">
                            {editingEventId !== null
                                ? <FaEdit />
                                : <FaPlus />
                            }
                        </div>

                    </div>

                    <form onSubmit={handleCreate}>

                        <div className="row g-4">

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Event Code
                                </label>

                                <input
                                    type="text"
                                    className="form-control admin-input"
                                    name="event_code"
                                    value={formData.event_code}
                                    onChange={handleChange}
                                    placeholder="Example: EVT001"
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Event Name
                                </label>

                                <input
                                    type="text"
                                    className="form-control admin-input"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter event name"
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Venue
                                </label>

                                <input
                                    type="text"
                                    className="form-control admin-input"
                                    name="venue"
                                    value={formData.venue}
                                    onChange={handleChange}
                                    placeholder="Enter event venue"
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Category
                                </label>

                                <select
                                    className="form-select admin-input"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="MUSIC">Music</option>
                                    <option value="SPORTS">Sports</option>
                                    <option value="TECHNOLOGY">Technology</option>
                                    <option value="COMEDY">Comedy</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Event Date and Time
                                </label>

                                <input
                                    type="datetime-local"
                                    className="form-control admin-input"
                                    name="event_date"
                                    value={formData.event_date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Ticket Price (₹)
                                </label>

                                <input
                                    type="number"
                                    className="form-control admin-input"
                                    name="ticket_price"
                                    value={formData.ticket_price}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    placeholder="Enter ticket price"
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Total Seats
                                </label>

                                <input
                                    type="number"
                                    className="form-control admin-input"
                                    name="total_seats"
                                    value={formData.total_seats}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    placeholder="Enter total seats"
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="admin-form-label">
                                    Available Seats
                                </label>

                                <input
                                    type="number"
                                    className="form-control admin-input"
                                    name="available_seats"
                                    value={formData.available_seats}
                                    onChange={handleChange}
                                    min="0"
                                    step="1"
                                    placeholder="Enter available seats"
                                    required
                                />
                            </div>

                        </div>

                        <div className="admin-form-actions">

                            <button
                                type="submit"
                                className="admin-primary-btn"
                                disabled={saving}
                            >
                                {saving ? (
                                    'Saving...'
                                ) : (
                                    <>
                                        <FaSave />
                                        {editingEventId !== null
                                            ? 'Update Event'
                                            : 'Create Event'
                                        }
                                    </>
                                )}
                            </button>

                            {editingEventId !== null && (
                                <button
                                    type="button"
                                    className="admin-cancel-btn"
                                    onClick={() => {
                                        resetForm();
                                        setError('');
                                        setSuccess('');
                                    }}
                                >
                                    <FaTimes /> Cancel Edit
                                </button>
                            )}

                        </div>

                    </form>

                </div>

                {/* Events Table */}
                <div className="admin-section-card events-management-card">

                    <div className="admin-section-heading">

                        <div>
                            <span className="admin-section-label">
                                YOUR EVENTS
                            </span>

                            <h3>Manage Events</h3>

                            <p>
                                View, edit, delete and manage event seats.
                            </p>
                        </div>

                        <div className="admin-heading-icon">
                            <FaCalendarAlt />
                        </div>

                    </div>

                    {loading ? (

                        <div className="admin-loading">
                            <div className="spinner-border text-primary" />
                            <p>Loading events...</p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table admin-events-table align-middle">

                                <thead>
                                    <tr>
                                        <th>EVENT</th>
                                        <th>CODE</th>
                                        <th>DATE</th>
                                        <th>PRICE</th>
                                        <th>SEATS</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {events.map((event) => (

                                        <tr key={event.id}>

                                            <td>
                                                <div className="admin-event-name">
                                                    <strong>{event.name}</strong>

                                                    <span>
                                                        <FaMapMarkerAlt />
                                                        {event.venue}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="event-code-badge">
                                                    {event.event_code}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-event-date">
                                                    <FaClock />
                                                    {formatDate(event.event_date)}
                                                </div>
                                            </td>

                                            <td>
                                                <strong className="admin-event-price">
                                                    ₹{event.ticket_price}
                                                </strong>
                                            </td>

                                            <td>
                                                <div className="admin-seat-info">
                                                    <strong>
                                                        {event.available_seats}
                                                        <span> / {event.total_seats}</span>
                                                    </strong>

                                                    <div className="seat-progress">
                                                        <div
                                                            className="seat-progress-fill"
                                                            style={{
                                                                width: `${
                                                                    event.total_seats > 0
                                                                        ? Math.min(
                                                                            100,
                                                                            (event.available_seats / event.total_seats) * 100
                                                                        )
                                                                        : 0
                                                                }%`
                                                            }}
                                                        />
                                                    </div>

                                                    <small>Available</small>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="admin-action-buttons">

                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn edit-btn"
                                                        title="Edit Event"
                                                        onClick={() => handleEdit(event)}
                                                    >
                                                        <FaEdit />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn seats-btn"
                                                        title="Add Seats"
                                                        onClick={() => {
                                                            setAddingSeatsEventId(
                                                                addingSeatsEventId === event.id
                                                                    ? null
                                                                    : event.id
                                                            );

                                                            setAdditionalSeats('');
                                                            setError('');
                                                            setSuccess('');
                                                        }}
                                                    >
                                                        <FaChair />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn delete-btn"
                                                        title="Delete Event"
                                                        disabled={deletingEventId === event.id}
                                                        onClick={() => handleDelete(event.id)}
                                                    >
                                                        <FaTrash />
                                                    </button>

                                                </div>

                                                {addingSeatsEventId === event.id && (

                                                    <div className="add-seats-panel">

                                                        <label>
                                                            Additional seats
                                                        </label>

                                                        <div className="d-flex gap-2">

                                                            <input
                                                                type="number"
                                                                className="form-control admin-input"
                                                                placeholder="Enter seats"
                                                                min="1"
                                                                step="1"
                                                                value={additionalSeats}
                                                                onChange={(e) =>
                                                                    setAdditionalSeats(e.target.value)
                                                                }
                                                            />

                                                            <button
                                                                type="button"
                                                                className="add-seats-submit"
                                                                onClick={() => handleAddSeats(event.id)}
                                                            >
                                                                Add
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="add-seats-close"
                                                                onClick={() => {
                                                                    setAddingSeatsEventId(null);
                                                                    setAdditionalSeats('');
                                                                }}
                                                            >
                                                                <FaTimes />
                                                            </button>

                                                        </div>

                                                    </div>

                                                )}

                                            </td>

                                        </tr>

                                    ))}

                                    {events.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="text-center py-5"
                                            >
                                                <FaCalendarAlt className="empty-events-icon" />

                                                <h5 className="mt-3">
                                                    No events found
                                                </h5>

                                                <p className="text-muted mb-0">
                                                    Create your first event using the form above.
                                                </p>
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;
