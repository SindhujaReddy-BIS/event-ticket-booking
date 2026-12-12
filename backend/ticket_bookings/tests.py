
import pytest
from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from events.models import Event
from .models import Booking

User = get_user_model()


@pytest.mark.django_db
def test_customer_can_book_event_tickets():

    customer = User.objects.create_user(
        email="customer@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="admin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK101",
        name="Python Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': 2},
        format='json'
    )

    assert response.status_code == 201

    assert Booking.objects.filter(
        user=customer,
        event=event
    ).exists()


@pytest.mark.django_db
def test_customer_cannot_book_more_than_available_seats():

    customer = User.objects.create_user(
        email="limited@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="limitedadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK102",
        name="Java Conference",
        venue="Hyderabad",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=2,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': 3},
        format='json'
    )

    assert response.status_code == 400

    event.refresh_from_db()

    assert event.available_seats == 2

    assert Booking.objects.filter(event=event).count() == 0
    

@pytest.mark.django_db
def test_customer_cannot_book_zero_tickets():

    customer = User.objects.create_user(
        email="zero@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="zeroadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK103",
        name="Python Workshop",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': 0},
        format='json'
    )

    assert response.status_code == 400

    event.refresh_from_db()

    assert event.available_seats == 100
    assert Booking.objects.filter(event=event).count() == 0
    

@pytest.mark.django_db
def test_customer_cannot_book_past_event():

    customer = User.objects.create_user(
        email="pastcustomer@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="pastadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK104",
        name="Past Java Conference",
        venue="Hyderabad",
        category="TECHNOLOGY",
        event_date=timezone.now() - timedelta(days=2),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': 2},
        format='json'
    )

    assert response.status_code == 400

    event.refresh_from_db()

    assert event.available_seats == 100

    assert Booking.objects.filter(event=event).count() == 0


@pytest.mark.django_db
def test_customer_cannot_book_negative_tickets():

    customer = User.objects.create_user(
        email="negative@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="negativeadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK105",
        name="Spring Boot Workshop",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': -2},
        format='json'
    )

    assert response.status_code == 400

    event.refresh_from_db()

    assert event.available_seats == 100

    assert Booking.objects.filter(event=event).count() == 0


@pytest.mark.django_db
def test_customer_cannot_book_without_ticket_quantity():

    customer = User.objects.create_user(
        email="missing@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="missingadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK106",
        name="Django Workshop",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {},
        format='json'
    )

    assert response.status_code == 400

    event.refresh_from_db()

    assert event.available_seats == 100

    assert Booking.objects.filter(event=event).count() == 0

@pytest.mark.django_db
def test_unauthenticated_user_cannot_book_tickets():

    admin = User.objects.create_user(
        email="securityadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK107",
        name="Security Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    client = APIClient()

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': 2},
        format='json'
    )

    assert response.status_code == 401

    event.refresh_from_db()

    assert event.available_seats == 100

    assert Booking.objects.filter(event=event).count() == 0


@pytest.mark.django_db
def test_booking_preserves_original_ticket_price():

    customer = User.objects.create_user(
        email="pricecheck@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="pricecheckadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK108",
        name="Java Developer Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()

    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/book/',
        {'tickets': 2},
        format='json'
    )

    assert response.status_code == 201

    booking = Booking.objects.get(
        user=customer,
        event=event
    )

    assert booking.total_price == Decimal("1000.00")

    event.ticket_price = Decimal("800.00")
    event.save()

    booking.refresh_from_db()

    assert booking.total_price == Decimal("1000.00")


@pytest.mark.django_db
def test_customer_can_view_only_their_own_bookings():

    customer1 = User.objects.create_user(
        email="customer1@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    customer2 = User.objects.create_user(
        email="customer2@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="bookingadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK110",
        name="Java Developer Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=96,
        created_by=admin
    )

    booking1 = Booking.objects.create(
        user=customer1,
        event=event,
        tickets=2,
        total_price=Decimal("1000.00")
    )

    Booking.objects.create(
        user=customer2,
        event=event,
        tickets=2,
        total_price=Decimal("1000.00")
    )

    refresh = RefreshToken.for_user(customer1)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.get('/api/bookings/me/')

    assert response.status_code == 200

    booking_ids = [item['id'] for item in response.data]

    assert booking1.id in booking_ids
    assert len(booking_ids) == 1

@pytest.mark.django_db
def test_customer_can_cancel_own_booking_and_restore_seats():

    customer = User.objects.create_user(
        email="cancelcustomer@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="canceladmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK111",
        name="Python Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=98,
        created_by=admin
    )

    booking = Booking.objects.create(
        user=customer,
        event=event,
        tickets=2,
        total_price=Decimal("1000.00"),
        status="CONFIRMED"
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/bookings/{booking.id}/cancel/'
    )

    assert response.status_code == 200

    booking.refresh_from_db()
    event.refresh_from_db()

    assert booking.status == 'CANCELLED'
    assert event.available_seats == 100


@pytest.mark.django_db
def test_customer_cannot_cancel_another_customers_booking():

    customer1 = User.objects.create_user(
        email="owner111@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    customer2 = User.objects.create_user(
        email="other111@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="admin111@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK112",
        name="Java Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=98,
        created_by=admin
    )

    booking = Booking.objects.create(
        user=customer1,
        event=event,
        tickets=2,
        total_price=Decimal("1000.00")
    )

    refresh = RefreshToken.for_user(customer2)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/bookings/{booking.id}/cancel/'
    )

    assert response.status_code == 404

    booking.refresh_from_db()
    event.refresh_from_db()

    assert booking.status == 'CONFIRMED'
    assert event.available_seats == 98


@pytest.mark.django_db
def test_customer_cannot_cancel_booking_twice():

    customer = User.objects.create_user(
        email="twice@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="twiceadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK113",
        name="Python Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=98,
        created_by=admin
    )

    booking = Booking.objects.create(
        user=customer,
        event=event,
        tickets=2,
        total_price=Decimal("1000.00")
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    first_response = client.post(
        f'/api/bookings/{booking.id}/cancel/'
    )

    second_response = client.post(
        f'/api/bookings/{booking.id}/cancel/'
    )

    assert first_response.status_code == 200
    assert second_response.status_code == 400

    event.refresh_from_db()

    assert event.available_seats == 100


@pytest.mark.django_db
def test_customer_cannot_cancel_after_event_starts():

    customer = User.objects.create_user(
        email="latecancel@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    admin = User.objects.create_user(
        email="lateadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="BOOK114",
        name="Tech Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() - timedelta(minutes=10),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=98,
        created_by=admin
    )

    booking = Booking.objects.create(
        user=customer,
        event=event,
        tickets=2,
        total_price=Decimal("1000.00")
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/bookings/{booking.id}/cancel/'
    )

    assert response.status_code == 400

    booking.refresh_from_db()
    event.refresh_from_db()

    assert booking.status == 'CONFIRMED'
    assert event.available_seats == 98

@pytest.mark.django_db
def test_admin_can_add_seats_to_event():

    admin = User.objects.create_user(
        email="addseatsadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="EVT200",
        name="Java Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("500.00"),
        total_seats=100,
        available_seats=80,
        created_by=admin
    )

    refresh = RefreshToken.for_user(admin)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        f'/api/events/{event.id}/add-seats/',
        {'seats': 50},
        format='json'
    )

    assert response.status_code == 200

    event.refresh_from_db()

    assert event.total_seats == 150
    assert event.available_seats == 130
