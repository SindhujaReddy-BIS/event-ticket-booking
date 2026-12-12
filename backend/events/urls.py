
from django.urls import path
from .views import AddSeatsView
from ticket_bookings.views import BookEventView
from .views import UpcomingEventsView, EventDetailView
from .views import (
    UpcomingEventsView,
    EventDetailView,
    EventSearchView
)

urlpatterns = [
    path('<int:pk>/add-seats/', AddSeatsView.as_view(), name='add-seats'),
    path(
    '<int:pk>/book/',
    BookEventView.as_view(),
    name='book-event'
    ),
    path('', UpcomingEventsView.as_view(),name='upcoming-events'),
    path('search/', EventSearchView.as_view(), name='event-search'),
    path('<int:pk>/', EventDetailView.as_view(), name='event-detail'),
]
