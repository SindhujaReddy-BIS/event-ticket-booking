# EventHub – Event Ticket Booking System

A full-stack Event Ticket Booking System built using Django REST Framework, PostgreSQL, and React.

EventHub allows customers to browse upcoming events, book tickets, manage their bookings, and cancel reservations. Administrators can create, update, and manage events and seat availability.

## Features

### Customer Features

- User registration and login with JWT authentication.
- Browse upcoming events.
- Search and filter events.
- Book event tickets.
- View personal booking history.
- Cancel bookings before the event starts.
- Automatic seat restoration after successful cancellation.

### Admin Features

- Create new events.
- Update existing events.
- Delete events that have no associated bookings.
- Add additional seats to events.
- Manage event information and ticket availability.

### Business Rules

- Event codes must be unique.
- Ticket quantity must be a whole number of at least one.
- Customers cannot book more tickets than available seats.
- Past events cannot be booked.
- Booking prices are stored at the time of booking.
- Only the booking owner can cancel a booking.
- A booking cannot be cancelled more than once.
- Cancelled bookings restore the corresponding seats.

## Technology Stack

### Backend

- Python
- Django
- Django REST Framework
- PostgreSQL
- JWT Authentication
- Pytest

### Frontend

- React
- Vite
- JavaScript
- Bootstrap
- Axios
- React Router

## Project Structure

```text
event-ticket-booking/
│
├── backend/
│   ├── accounts/
│   ├── events/
│   ├── ticket_bookings/
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── index.html
│
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-ticket-booking
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory using `.env.example` as a template.

Configure the following variables:

```dotenv
DJANGO_SECRET_KEY=your-secret-key
DEBUG=True
DB_NAME=event_ticket_booking
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
```

Create a PostgreSQL database named:

```text
event_ticket_booking
```

Make sure PostgreSQL is running and your database credentials are correct.

### 4. Run Database Migrations

From the backend directory:

```bash
python manage.py migrate
```

### 5. Create an Administrator Account

```bash
python manage.py createsuperuser
```

Follow the prompts to create your administrator account.

### 6. Start the Backend Server

```bash
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

### 7. Frontend Setup

Open another terminal and navigate to the frontend directory from the project root:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173/

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Register a customer |
| POST | `/api/auth/login/` | Login |
| POST | `/api/auth/token/refresh/` | Refresh JWT |
| GET | `/api/auth/protected-test/` | Test protected access |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events/` | List upcoming events |
| POST | `/api/events/` | Create an event (Admin) |
| GET | `/api/events/search/` | Search and filter events |
| GET | `/api/events/{id}/` | Retrieve an event |
| PUT | `/api/events/{id}/` | Update an event (Admin) |
| DELETE | `/api/events/{id}/` | Delete an event (Admin) |
| POST | `/api/events/{id}/book/` | Book tickets |
| POST | `/api/events/{id}/add-seats/` | Add seats (Admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/bookings/me/` | View personal bookings |
| POST | `/api/bookings/{id}/cancel/` | Cancel a booking |

Protected endpoints require JWT authentication.

## Running Tests

From the backend directory, activate the virtual environment and run:

```bash
pytest
```

### Test Results

The backend test suite currently passes all **44 tests**.

The tests cover:

- User registration and authentication.
- Event creation and validation.
- Event searching and filtering.
- Admin permissions.
- Ticket booking validation.
- Seat availability management.
- Booking cancellation.
- Booking ownership and business rules.

## Frontend Production Build

From the frontend directory, run:

```bash
npm run build
```

The React production build has been verified successfully.

## My AI Usage

### AI Tool Used

- ChatGPT (OpenAI).

### How I Used AI

I used ChatGPT as a development assistant throughout the project.

I used AI assistance for:

- Planning the project structure and application architecture.
- Understanding Django REST Framework concepts.
- Developing API endpoints, serializers, and authentication logic.
- Writing and debugging backend test cases using Pytest.
- Understanding and implementing ticket booking and cancellation business rules.
- Developing React components and integrating the frontend with the backend.
- Debugging errors and improving application functionality.
- Preparing project documentation and setup instructions.

### My Reflection

Using AI helped me understand unfamiliar concepts, troubleshoot errors, and improve my development workflow.

I treated AI suggestions as guidance, reviewed the generated code, tested the implemented functionality, and made corrections when necessary.

Through this project, I gained practical experience with full-stack development, REST API integration, JWT authentication, PostgreSQL, React, and test-driven development.

I understand the application's architecture, business rules, and implementation and am prepared to explain my technical decisions during discussions.

## Application Screenshots

### 1. Home Page

![Home Page](screenshots/home.png)

### 2. User Registration

![Registration Page](screenshots/Registration.png)

### 3. User Login

![Login Page](screenshots/Login.png)

### 4. Available Events

![Available Events](screenshots/AvailableEvents.png)

### 5. Event Booking

![Event Booking](screenshots/EventBooking.png)

### 6. My Bookings

![My Bookings](screenshots/MyBookings.png)

### 7. Admin Dashboard

![Admin Dashboard](screenshots/AdminDashBoard.png)

### 8. Backend Test Results

![Backend Test Results](screenshots/testresults.png)

## Future Improvements

- Online payment gateway integration.
- Email booking confirmations.
- Event image uploads.
- Docker-based deployment.
- CI/CD pipeline integration.
- Advanced admin analytics.

## Author

Developed as a full-stack Event Ticket Booking System project for the Incubyte assessment.