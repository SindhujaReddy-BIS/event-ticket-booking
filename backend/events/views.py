
from rest_framework import generics
from django.utils import timezone
from django.db.models.deletion import ProtectedError
from .models import Event
from .serializers import EventSerializer
from .permissions import IsAdminOrReadOnly
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, serializers
from rest_framework.permissions import IsAuthenticated

class UpcomingEventsView(generics.ListCreateAPIView):

    serializer_class = EventSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        return Event.objects.filter(
            event_date__gt=timezone.now()
        ).order_by('event_date')

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class EventDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = EventSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        return Event.objects.all()

    def perform_update(self, serializer):
        serializer.save(created_by=serializer.instance.created_by)

    def destroy(self, request, *args, **kwargs):
        event = self.get_object()

        try:
            event.delete()

        except ProtectedError:
            return Response(
                {
                    'error': 'This event cannot be deleted because bookings are associated with it.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class EventSearchView(generics.ListAPIView):

    serializer_class = EventSerializer

    def get_queryset(self):

        queryset = Event.objects.filter(
            event_date__gt=timezone.now()
        )

        name = self.request.query_params.get('name')
        venue = self.request.query_params.get('venue')
        category = self.request.query_params.get('category')

        from_date = self.request.query_params.get('from_date')
        to_date = self.request.query_params.get('to_date')

        min_price = self.request.query_params.get('min_price')

        if name:
            queryset = queryset.filter(
                name__icontains=name
            )

        if venue:
            queryset = queryset.filter(
                venue__icontains=venue
            )

        if category:
            queryset = queryset.filter(
                category__iexact=category
            )

        if from_date:
            queryset = queryset.filter(
                event_date__date__gte=from_date
            )

        if to_date:
            queryset = queryset.filter(
                event_date__date__lte=to_date
            )

        if min_price:
            queryset = queryset.filter(
                ticket_price__gte=min_price
            )
        max_price = self.request.query_params.get('max_price')

        if max_price:
            queryset = queryset.filter(
               ticket_price__lte=max_price
            )
        return queryset.order_by('event_date')


class AddSeatsView(APIView):

    permission_classes = [IsAdminOrReadOnly]

    @transaction.atomic
    def post(self, request, pk):

        if not request.user.is_authenticated:
            return Response(
                {'error': 'Authentication required.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        seats = request.data.get('seats')

        try:
            seats = serializers.IntegerField(
                min_value=1
            ).run_validation(seats)
        except serializers.ValidationError as error:
            return Response(
                {'error': error.detail},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            event = Event.objects.select_for_update().get(pk=pk)
        except Event.DoesNotExist:
            return Response(
                {'error': 'Event not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        event.total_seats += seats
        event.available_seats += seats

        event.save(
            update_fields=['total_seats', 'available_seats']
        )

        return Response(
            {
                'message': 'Seats added successfully.',
                'event': event.name,
                'total_seats': event.total_seats,
                'available_seats': event.available_seats
            },
            status=status.HTTP_200_OK
        )
