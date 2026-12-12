
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
def test_customer_registration_success(api_client):
    data = {
        "email": "customer@example.com",
        "first_name": "Sindhu",
        "last_name": "Reddy",
        "password": "StrongPass123!",
        "password2": "StrongPass123!"
    }

    response = api_client.post(
        "/api/auth/register/",
        data,
        format="json"
    )

    assert response.status_code == 201
    assert User.objects.filter(
        email="customer@example.com"
    ).exists()


@pytest.mark.django_db
def test_registration_rejects_duplicate_email(api_client):
    User.objects.create_user(
        email="customer@example.com",
        password="StrongPass123!"
    )

    data = {
        "email": "customer@example.com",
        "first_name": "Another",
        "last_name": "Customer",
        "password": "StrongPass123!",
        "password2": "StrongPass123!"
    }

    response = api_client.post(
        "/api/auth/register/",
        data,
        format="json"
    )

    assert response.status_code == 400


@pytest.mark.django_db
def test_registration_rejects_password_mismatch(api_client):
    data = {
        "email": "newcustomer@example.com",
        "first_name": "New",
        "last_name": "Customer",
        "password": "StrongPass123!",
        "password2": "DifferentPass123!"
    }

    response = api_client.post(
        "/api/auth/register/",
        data,
        format="json"
    )

    assert response.status_code == 400


# Create your tests here.

@pytest.mark.django_db
def test_customer_login_success(api_client):
    User.objects.create_user(
        email="login@example.com",
        password="StrongPass123!"
    )

    data = {
        "email": "login@example.com",
        "password": "StrongPass123!"
    }

    response = api_client.post(
        "/api/auth/login/",
        data,
        format="json"
    )

    assert response.status_code == 200
    assert "access" in response.data
    assert "refresh" in response.data


@pytest.mark.django_db
def test_customer_login_rejects_wrong_password(api_client):
    User.objects.create_user(
        email="login@example.com",
        password="StrongPass123!"
    )

    data = {
        "email": "login@example.com",
        "password": "WrongPass123!"
    }

    response = api_client.post(
        "/api/auth/login/",
        data,
        format="json"
    )

    assert response.status_code == 401


@pytest.mark.django_db
def test_customer_login_rejects_unknown_email(api_client):
    data = {
        "email": "unknown@example.com",
        "password": "StrongPass123!"
    }

    response = api_client.post(
        "/api/auth/login/",
        data,
        format="json"
    )

    assert response.status_code == 401


@pytest.mark.django_db
def test_refresh_token_success(api_client):

    User.objects.create_user(
        email="refresh@example.com",
        password="StrongPass123!"
    )

    login_response = api_client.post(
        "/api/auth/login/",
        {
            "email": "refresh@example.com",
            "password": "StrongPass123!"
        },
        format="json"
    )

    refresh_token = login_response.data['refresh']

    response = api_client.post(
        "/api/auth/token/refresh/",
        {
            "refresh": refresh_token
        },
        format="json"
    )

    assert response.status_code == 200
    assert "access" in response.data


@pytest.mark.django_db
def test_refresh_token_rejects_invalid_token(api_client):

    response = api_client.post(
        "/api/auth/token/refresh/",
        {
            "refresh": "invalid-token"
        },
        format="json"
    )

    assert response.status_code == 401

@pytest.mark.django_db
def test_protected_api_rejects_unauthenticated_user(api_client):

    response = api_client.get('/api/auth/protected-test/')

    assert response.status_code == 401


@pytest.mark.django_db
def test_protected_api_accepts_authenticated_user(api_client):

    User.objects.create_user(
        email="protected@example.com",
        password="StrongPass123!"
    )

    login_response = api_client.post(
        '/api/auth/login/',
        {
            'email': 'protected@example.com',
            'password': 'StrongPass123!'
        },
        format='json'
    )

    access_token = login_response.data['access']

    api_client.credentials(
        HTTP_AUTHORIZATION=f'Bearer {access_token}'
    )

    response = api_client.get('/api/auth/protected-test/')

    assert response.status_code == 200
    assert response.data['email'] == 'protected@example.com'
