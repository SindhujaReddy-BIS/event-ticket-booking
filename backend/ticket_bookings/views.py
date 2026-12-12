
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import serializers, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from events.models import Event
from .models import Booking


class BookEventView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):

        tickets = request.data.get('tickets')

        try:
            tickets = serializers.IntegerField(
                min_value=1
            ).run_validation(tickets)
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

        if event.event_date <= timezone.now():
            return Response(
                {'error': 'Cannot book a past event.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if tickets > event.available_seats:
            return Response(
                {'error': 'Not enough seats available.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        total_price = event.ticket_price * tickets

        booking = Booking.objects.create(
            user=request.user,
            event=event,
            tickets=tickets,
            total_price=total_price,
            status='CONFIRMED'
        )

        event.available_seats -= tickets

        event.save(update_fields=['available_seats'])

        return Response(
            {
                'message': 'Tickets booked successfully.',
                'booking_id': booking.id,
                'event': event.name,
                'tickets': booking.tickets,
                'total_price': str(booking.total_price),
                'status': booking.status,
                'available_seats': event.available_seats
            },
            status=status.HTTP_201_CREATED
        )

class MyBookingsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        bookings = Booking.objects.filter(
            user=request.user
        ).select_related('event').order_by('-booked_at')

        data = [
            {
                'id': booking.id,
                'event': booking.event.name,
                'event_code': booking.event.event_code,
                'tickets': booking.tickets,
                'total_price': str(booking.total_price),
                'status': booking.status,
                'booked_at': booking.booked_at,
            }
            for booking in bookings
        ]

        return Response(
            data,
            status=status.HTTP_200_OK
        )
        

class CancelBookingView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):

        booking = get_object_or_404(
            Booking.objects.select_for_update().select_related('event'),
            pk=pk,
            user=request.user
        )

        if booking.status == 'CANCELLED':
            return Response(
                {'error': 'Booking is already cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        event = Event.objects.select_for_update().get(
            pk=booking.event_id
        )

        if event.event_date <= timezone.now():
            return Response(
                {'error': 'Cannot cancel booking after the event has started.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        booking.status = 'CANCELLED'
        booking.save(update_fields=['status'])

        event.available_seats += booking.tickets
        event.save(update_fields=['available_seats'])

        return Response(
            {
                'message': 'Booking cancelled successfully.',
                'booking_id': booking.id,
                'status': booking.status,
                'available_seats': event.available_seats
            },
            status=status.HTTP_200_OK
        )

