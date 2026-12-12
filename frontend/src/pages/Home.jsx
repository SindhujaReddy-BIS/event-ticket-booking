
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaTicketAlt,
    FaSearch,
    FaMusic,
    FaFutbol,
    FaLaptopCode,
    FaLaugh,
    FaStar,
    FaArrowRight
} from 'react-icons/fa';

import API from '../services/api';
import './Home.css';

const categories = [
    'ALL',
    'MUSIC',
    'SPORTS',
    'TECHNOLOGY',
    'COMEDY',
    'OTHER'
];

const categoryIcons = {
    MUSIC: <FaMusic />,
    SPORTS: <FaFutbol />,
    TECHNOLOGY: <FaLaptopCode />,
    COMEDY: <FaLaugh />,
    OTHER: <FaStar />
};

const categoryStyles = {
    MUSIC: 'music',
    SPORTS: 'sports',
    TECHNOLOGY: 'technology',
    COMEDY: 'comedy',
    OTHER: 'other'
};

const Home = () => {
    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [bookingEventId, setBookingEventId] = useState(null);

    const fetchEvents = async () => {
        try {
            setError('');
            const response = await API.get('events/');

            const eventData = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            setEvents(eventData);
        } catch (error) {
            console.error('Error fetching events:', error);
            setError('Unable to load events. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const matchesSearch =
                event.name.toLowerCase().includes(search.toLowerCase()) ||
                event.venue.toLowerCase().includes(search.toLowerCase());

            const matchesCategory =
                selectedCategory === 'ALL' ||
                event.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [events, search, selectedCategory]);

    const handleBooking = async (event) => {
        const token = sessionStorage.getItem('access_token');

        if (!token) {
            alert('Please login before booking tickets.');
            navigate('/login');
            return;
        }

        if (new Date(event.event_date) <= new Date()) {
            alert('Sorry, this event has already started.');
            return;
        }

        if (event.available_seats <= 0) {
            alert('Sorry, this event is sold out.');
            return;
        }

        const tickets = prompt(
            `How many tickets do you want for ${event.name}?`
        );

        if (tickets === null) return;

        const quantity = Number(tickets);

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert('Please enter a valid ticket quantity.');
            return;
        }

        if (quantity > event.available_seats) {
            alert(`Only ${event.available_seats} seats are available.`);
            return;
        }

        try {
            setBookingEventId(event.id);

            const response = await API.post(
                `events/${event.id}/book/`,
                { tickets: quantity }
            );

            alert(
                `Booking successful!\n\n` +
                `Event: ${response.data.event}\n` +
                `Tickets: ${response.data.tickets}\n` +
                `Total Price: ₹${response.data.total_price}`
            );

            await fetchEvents();
        } catch (error) {
            alert(
                error.response?.data?.error ||
                error.response?.data?.detail ||
                'Booking failed. Please try again.'
            );
        } finally {
            setBookingEventId(null);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    return (
        <div className="eventhub-home">

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-glow hero-glow-one"></div>
                <div className="hero-glow hero-glow-two"></div>

                <div className="container hero-content">
                    <div className="hero-badge">
                        <FaStar />
                        <span>YOUR NEXT EXPERIENCE STARTS HERE</span>
                    </div>

                    <h1>
                        Life is better
                        <br />
                        with <span>live experiences.</span>
                    </h1>

                    <p>
                        Discover unforgettable events, explore new experiences
                        and book your tickets in just a few clicks.
                    </p>

                    <a href="#events" className="hero-button">
                        Explore Events
                        <FaArrowRight />
                    </a>

                    <div className="hero-highlights">
                        <div>
                            <FaTicketAlt />
                            <span>Easy Booking</span>
                        </div>
                        <div>
                            <FaCalendarAlt />
                            <span>Exciting Events</span>
                        </div>
                        <div>
                            <FaStar />
                            <span>Unforgettable Moments</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Events Section */}
            <section id="events" className="events-section">
                <div className="container">

                    <div className="events-heading">
                        <div>
                            <span className="section-eyebrow">
                                FIND YOUR EXPERIENCE
                            </span>
                            <h2>Explore Events</h2>
                            <p>
                                Discover something exciting happening near you.
                            </p>
                        </div>

                        <div className="events-count">
                            <FaTicketAlt />
                            {events.length} Events
                        </div>
                    </div>

                    {/* Search */}
                    <div className="event-search">
                        <FaSearch />
                        <input
                            type="text"
                            placeholder="Search events by name or venue..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Category Filters */}
                    <div className="category-filters">
                        {categories.map((category) => (
                            <button
                                key={category}
                                className={
                                    selectedCategory === category
                                        ? 'category-button active'
                                        : 'category-button'
                                }
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category === 'ALL'
                                    ? 'All Events'
                                    : category.charAt(0) +
                                      category.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="events-message">
                            <div className="spinner-border text-primary"></div>
                            <p>Finding amazing events for you...</p>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="events-error">
                            <p>{error}</p>
                            <button onClick={fetchEvents}>Try Again</button>
                        </div>
                    )}

                    {/* No Events */}
                    {!loading && !error && filteredEvents.length === 0 && (
                        <div className="events-message empty-events">
                            <FaTicketAlt />
                            <h4>No events found</h4>
                            <p>
                                Try another search or select a different category.
                            </p>
                            <button
                                onClick={() => {
                                    setSearch('');
                                    setSelectedCategory('ALL');
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}

                    {/* Event Cards */}
                    {!loading && !error && filteredEvents.length > 0 && (
                        <div className="row g-4">
                            {filteredEvents.map((event) => {
                                const soldOut = event.available_seats <= 0;
                                const started =
                                    new Date(event.event_date) <= new Date();

                                const categoryClass =
                                    categoryStyles[event.category] || 'other';

                                return (
                                    <div
                                        className="col-md-6 col-lg-4"
                                        key={event.id}
                                    >
                                        <div className="premium-event-card">

                                            <div
                                                className={`event-card-banner ${categoryClass}`}
                                            >
                                                <div className="banner-category">
                                                    {categoryIcons[event.category] || <FaStar />}
                                                    {event.category}
                                                </div>

                                                <div className="banner-ticket-icon">
                                                    <FaTicketAlt />
                                                </div>

                                                <div className="banner-caption">
                                                    <span>MAKE IT MEMORABLE</span>
                                                    <h3>{event.name}</h3>
                                                </div>
                                            </div>

                                            <div className="event-card-content">

                                                <h4>{event.name}</h4>

                                                <div className="event-detail">
                                                    <FaMapMarkerAlt />
                                                    <span>{event.venue}</span>
                                                </div>

                                                <div className="event-detail">
                                                    <FaCalendarAlt />
                                                    <span>
                                                        {formatDate(event.event_date)}
                                                    </span>
                                                </div>

                                                <div className="event-card-divider"></div>

                                                <div className="event-card-bottom">
                                                    <div className="event-price">
                                                        <small>Starting from</small>
                                                        <h3>
                                                            ₹{Number(event.ticket_price).toLocaleString('en-IN')}
                                                        </h3>
                                                    </div>

                                                    <button
                                                        className="book-button"
                                                        disabled={
                                                            soldOut ||
                                                            started ||
                                                            bookingEventId === event.id
                                                        }
                                                        onClick={() => handleBooking(event)}
                                                    >
                                                        {bookingEventId === event.id
                                                            ? 'Booking...'
                                                            : soldOut
                                                            ? 'Sold Out'
                                                            : started
                                                            ? 'Event Started'
                                                            : 'Book Now'}
                                                        {!soldOut && !started && (
                                                            <FaArrowRight />
                                                        )}
                                                    </button>
                                                </div>

                                                <div className="seat-availability">
                                                    <span
                                                        className={
                                                            soldOut
                                                                ? 'seat-dot sold'
                                                                : 'seat-dot'
                                                        }
                                                    ></span>
                                                    {event.available_seats} seats available
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Bottom Call To Action */}
            <section className="experience-section">
                <div className="container">
                    <div className="experience-content">
                        <FaStar className="experience-star" />
                        <h2>Make every moment count.</h2>
                        <p>
                            Your next unforgettable experience is just one
                            ticket away.
                        </p>
                        <a href="#events">
                            Find Your Next Event <FaArrowRight />
                        </a>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Home;
