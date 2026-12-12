import pytest
from decimal import Decimal
from datetime import timedelta
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Event

User = get_user_model()


@pytest.mark.django_db
def test_admin_can_create_event():
    admin = User.objects.create_user(
        email="admin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="EVT001",
        name="Coldplay Concert",
        venue="Bengaluru Stadium",
        category="MUSIC",
        event_date=timezone.now() + timedelta(days=10),
        ticket_price=Decimal("1500.00"),
        total_seats=500,
        available_seats=500,
        created_by=admin
    )

    assert event.name == "Coldplay Concert"
    assert event.event_code == "EVT001"
    assert event.available_seats == 500
    assert event.created_by == admin


@pytest.mark.django_db
def test_event_string_representation():
    admin = User.objects.create_user(
        email="admin2@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="EVT002",
        name="Rock Music Festival",
        venue="Hyderabad Arena",
        category="MUSIC",
        event_date=timezone.now() + timedelta(days=15),
        ticket_price=Decimal("2000.00"),
        total_seats=1000,
        available_seats=1000,
        created_by=admin
    )

    assert str(event) == "Rock Music Festival"
  
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_get_upcoming_events():
    admin = User.objects.create_user(
        email="eventadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    Event.objects.create(
        event_code="EVT003",
        name="Upcoming Music Concert",
        venue="Bengaluru Stadium",
        category="MUSIC",
        event_date=timezone.now() + timedelta(days=10),
        ticket_price=Decimal("1500.00"),
        total_seats=500,
        available_seats=500,
        created_by=admin
    )

    Event.objects.create(
        event_code="EVT004",
        name="Past Music Concert",
        venue="Hyderabad Arena",
        category="MUSIC",
        event_date=timezone.now() - timedelta(days=2),
        ticket_price=Decimal("1000.00"),
        total_seats=300,
        available_seats=100,
        created_by=admin
    )

    client = APIClient()

    response = client.get('/api/events/')

    assert response.status_code == 200
    assert len(response.data) == 1
    assert response.data[0]['name'] == "Upcoming Music Concert"




@pytest.mark.django_db
def test_admin_can_create_event():
    admin = User.objects.create_user(
        email="createadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    refresh = RefreshToken.for_user(admin)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        '/api/events/',
        {
            'event_code': 'EVT005',
            'name': 'Technology Conference',
            'venue': 'Bengaluru Convention Centre',
            'category': 'TECHNOLOGY',
            'event_date': (
                timezone.now() + timedelta(days=20)
            ).isoformat(),
            'ticket_price': '2500.00',
            'total_seats': 300,
            'available_seats': 300,
        },
        format='json'
    )

    assert response.status_code == 201
    assert response.data['name'] == 'Technology Conference'


@pytest.mark.django_db
def test_customer_cannot_create_event():
    customer = User.objects.create_user(
        email="customer@example.com",
        password="StrongPass123!"
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.post(
        '/api/events/',
        {
            'event_code': 'EVT006',
            'name': 'Customer Created Event',
            'venue': 'Bengaluru Stadium',
            'category': 'MUSIC',
            'event_date': (
                timezone.now() + timedelta(days=20)
            ).isoformat(),
            'ticket_price': '1000.00',
            'total_seats': 100,
            'available_seats': 100,
        },
        format='json'
    )

    assert response.status_code == 403


def create_admin_client(email):
    admin = User.objects.create_user(
        email=email,
        password="StrongPass123!",
        role="ADMIN"
    )

    refresh = RefreshToken.for_user(admin)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    return client


def valid_event_payload(event_code="EVT100"):
    return {
        'event_code': event_code,
        'name': 'Python Developer Conference',
        'venue': 'Bengaluru Convention Centre',
        'category': 'TECHNOLOGY',
        'event_date': (
            timezone.now() + timedelta(days=20)
        ).isoformat(),
        'ticket_price': '1500.00',
        'total_seats': 300,
        'available_seats': 300,
    }


@pytest.mark.django_db
def test_event_code_must_be_unique():
    client = create_admin_client("unique@example.com")

    client.post(
        '/api/events/',
        valid_event_payload("EVT100"),
        format='json'
    )

    response = client.post(
        '/api/events/',
        valid_event_payload("EVT100"),
        format='json'
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_ticket_price_must_be_positive():
    client = create_admin_client("price@example.com")

    payload = valid_event_payload("EVT101")
    payload['ticket_price'] = '-100.00'

    response = client.post(
        '/api/events/',
        payload,
        format='json'
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_total_seats_must_be_at_least_one():
    client = create_admin_client("seats@example.com")

    payload = valid_event_payload("EVT102")
    payload['total_seats'] = 0
    payload['available_seats'] = 0

    response = client.post(
        '/api/events/',
        payload,
        format='json'
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_available_seats_cannot_exceed_total_seats():
    client = create_admin_client("available@example.com")

    payload = valid_event_payload("EVT103")
    payload['total_seats'] = 100
    payload['available_seats'] = 150

    response = client.post(
        '/api/events/',
        payload,
        format='json'
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_event_date_must_be_in_future():
    client = create_admin_client("date@example.com")

    payload = valid_event_payload("EVT104")
    payload['event_date'] = (
        timezone.now() - timedelta(days=2)
    ).isoformat()

    response = client.post(
        '/api/events/',
        payload,
        format='json'
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_admin_can_update_event():
    client = create_admin_client("updateadmin@example.com")

    payload = valid_event_payload("EVT200")

    create_response = client.post(
        '/api/events/',
        payload,
        format='json'
    )

    event_id = create_response.data['id']

    response = client.patch(
        f'/api/events/{event_id}/',
        {'name': 'Updated Python Conference'},
        format='json'
    )

    assert response.status_code == 200
    assert response.data['name'] == 'Updated Python Conference'


@pytest.mark.django_db
def test_customer_cannot_update_event():
    admin = User.objects.create_user(
        email="eventowner@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    event = Event.objects.create(
        event_code="EVT201",
        name="Original Event",
        venue="Bengaluru Stadium",
        category="MUSIC",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("1000.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    customer = User.objects.create_user(
        email="updatecustomer@example.com",
        password="StrongPass123!"
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    response = client.patch(
        f'/api/events/{event.id}/',
        {'name': 'Customer Updated Event'},
        format='json'
    )

    assert response.status_code == 403

    

@pytest.mark.django_db
def test_admin_can_delete_event():

    client = create_admin_client("deleteadmin@example.com")

    event = Event.objects.create(
        event_code="DELETE100",
        name="Delete Test Event",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("1000.00"),
        total_seats=100,
        available_seats=100,
        created_by=User.objects.get(
            email="deleteadmin@example.com"
        )
    )

    response = client.delete(f'/api/events/{event.id}/')

    assert response.status_code == 204
    assert not Event.objects.filter(id=event.id).exists()


@pytest.mark.django_db
def test_customer_cannot_delete_event():

    customer = User.objects.create_user(
        email="deletecustomer@example.com",
        password="StrongPass123!",
        role="CUSTOMER"
    )

    refresh = RefreshToken.for_user(customer)

    client = APIClient()
    client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}'
    )

    event = Event.objects.create(
        event_code="DELETE200",
        name="Customer Delete Test",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("1000.00"),
        total_seats=100,
        available_seats=100,
        created_by=customer
    )

    response = client.delete(f'/api/events/{event.id}/')

    assert response.status_code == 403
    assert Event.objects.filter(id=event.id).exists()

@pytest.mark.django_db
def test_search_events_by_name():

    client = APIClient()

    admin = User.objects.create_user(
        email="searchadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    Event.objects.create(
        event_code="SEARCH100",
        name="Python Developer Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("1500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    response = client.get('/api/events/search/?name=Python')

    assert response.status_code == 200
    assert len(response.data) == 1
    assert response.data[0]['name'] == "Python Developer Conference"


@pytest.mark.django_db
def test_search_events_by_venue():

    client = APIClient()

    admin = User.objects.create_user(
        email="venueadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    Event.objects.create(
        event_code="VENUE100",
        name="Java Conference",
        venue="Bengaluru Convention Centre",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("1500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    response = client.get(
        '/api/events/search/?venue=Bengaluru'
    )

    assert response.status_code == 200
    assert len(response.data) == 1
    assert response.data[0]['venue'] == "Bengaluru Convention Centre"

@pytest.mark.django_db
def test_search_events_by_category():

    client = APIClient()

    admin = User.objects.create_user(
        email="categoryadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    Event.objects.create(
        event_code="CATEGORY100",
        name="Rock Music Festival",
        venue="Bengaluru Stadium",
        category="MUSIC",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("2000.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    response = client.get(
        '/api/events/search/?category=MUSIC'
    )

    assert response.status_code == 200
    assert len(response.data) == 1
    assert response.data[0]['category'] == "MUSIC"
    
@pytest.mark.django_db
def test_search_events_by_date_range():

    client = APIClient()

    admin = User.objects.create_user(
        email="dateadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    today = timezone.now().date()

    Event.objects.create(
        event_code="DATE100",
        name="Python Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=20),
        ticket_price=Decimal("1500.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    Event.objects.create(
        event_code="DATE200",
        name="Java Conference",
        venue="Bengaluru",
        category="TECHNOLOGY",
        event_date=timezone.now() + timedelta(days=40),
        ticket_price=Decimal("2000.00"),
        total_seats=100,
        available_seats=100,
        created_by=admin
    )

    response = client.get(
        f'/api/events/search/?from_date={(today + timedelta(days=15)).isoformat()}&to_date={(today + timedelta(days=25)).isoformat()}'
    )

    assert response.status_code == 200
    assert len(response.data) == 1
    assert response.data[0]['name'] == "Python Conference"
    
@pytest.mark.django_db
def test_filter_events_by_minimum_price():
    client = APIClient()

    admin = User.objects.create_user(
        email="priceadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    cheap_event = Event.objects.create(
        **{
            **valid_event_payload("EVT201"),
            "ticket_price": Decimal("500.00")
        },
        created_by=admin
    )

    expensive_event = Event.objects.create(
        **{
            **valid_event_payload("EVT202"),
            "ticket_price": Decimal("1500.00")
        },
        created_by=admin
    )

    response = client.get(
        "/api/events/search/?min_price=1000"
    )

    assert response.status_code == 200

    event_ids = [event["id"] for event in response.data]

    assert cheap_event.id not in event_ids
    assert expensive_event.id in event_ids


@pytest.mark.django_db
def test_filter_events_by_maximum_price():
    client = APIClient()

    admin = User.objects.create_user(
        email="maxpriceadmin@example.com",
        password="StrongPass123!",
        role="ADMIN"
    )

    cheap_event = Event.objects.create(
        **{
            **valid_event_payload("EVT301"),
            "ticket_price": Decimal("500.00")
        },
        created_by=admin
    )

    expensive_event = Event.objects.create(
        **{
            **valid_event_payload("EVT302"),
            "ticket_price": Decimal("1500.00")
        },
        created_by=admin
    )

    response = client.get(
        "/api/events/search/?max_price=1000"
    )

    assert response.status_code == 200

    event_ids = [event["id"] for event in response.data]

    assert cheap_event.id in event_ids
    assert expensive_event.id not in event_ids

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