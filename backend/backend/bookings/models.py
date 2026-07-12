from django.db import models
from django.conf import settings
from django.utils import timezone


class Booking(models.Model):
    class Status(models.TextChoices):
        UPCOMING = 'upcoming'
        ONGOING = 'ongoing'
        COMPLETED = 'completed'
        CANCELLED = 'cancelled'

    resource = models.ForeignKey(
        'assets.Asset', on_delete=models.PROTECT, related_name='bookings',
    )
    booked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='bookings',
    )
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.UPCOMING)
    purpose = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def is_overdue(self):
        return self.status == 'ongoing' and self.end_time < timezone.now()
