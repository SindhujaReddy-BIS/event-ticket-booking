
from rest_framework import serializers
from django.utils import timezone

from .models import Event


class EventSerializer(serializers.ModelSerializer):

    class Meta:
        model = Event
        fields = [
            'id',
            'event_code',
            'name',
            'venue',
            'category',
            'event_date',
            'ticket_price',
            'total_seats',
            'available_seats',
        ]

    def validate_event_code(self, value):
        queryset = Event.objects.filter(event_code=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "This event code already exists."
            )

        return value

    def validate_ticket_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Ticket price must be greater than zero."
            )

        return value

    def validate_total_seats(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Total seats must be at least 1."
            )

        return value

    def validate(self, attrs):
        total_seats = attrs.get(
            'total_seats',
            self.instance.total_seats if self.instance else None
        )

        available_seats = attrs.get(
            'available_seats',
            self.instance.available_seats if self.instance else None
        )

        if (
            total_seats is not None
            and available_seats is not None
            and available_seats > total_seats
        ):
            raise serializers.ValidationError({
                'available_seats':
                    'Available seats cannot exceed total seats.'
            })

        event_date = attrs.get('event_date')

        if event_date is not None and event_date <= timezone.now():
            raise serializers.ValidationError({
                'event_date': 'Event date must be in the future.'
            })

        return attrs
