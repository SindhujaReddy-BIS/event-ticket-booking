
from django.contrib import admin
from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'event_code',
        'name',
        'venue',
        'category',
        'event_date',
        'ticket_price',
        'available_seats',
    )

    search_fields = ('name', 'event_code', 'venue')

    list_filter = ('category', 'event_date')
