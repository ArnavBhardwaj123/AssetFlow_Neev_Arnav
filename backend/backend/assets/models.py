from django.db import models
from django.conf import settings


class Asset(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = 'available'
        ALLOCATED = 'allocated'
        RESERVED = 'reserved'
        UNDER_MAINTENANCE = 'under_maintenance'
        LOST = 'lost'
        RETIRED = 'retired'
        DISPOSED = 'disposed'

    name = models.CharField(max_length=255)
    tag = models.CharField(max_length=20, unique=True, blank=True)
    category = models.ForeignKey(
        'organization.AssetCategory', on_delete=models.PROTECT, related_name='assets',
    )
    serial_number = models.CharField(max_length=255, blank=True)
    acquisition_date = models.DateField(null=True, blank=True)
    acquisition_cost = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    condition = models.CharField(max_length=50, default='good', blank=True)
    location = models.CharField(max_length=255, blank=True)
    is_bookable = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)
    department = models.ForeignKey(
        'organization.Department', null=True, blank=True,
        on_delete=models.SET_NULL, related_name='assets',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.pk:
            super().save(*args, **kwargs)
            self.tag = f'AF-{self.pk:04d}'
            kwargs.pop('force_insert', None)
            super().save(*args, **kwargs)
        else:
            super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.tag} - {self.name}'
