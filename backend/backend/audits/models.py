from django.db import models
from django.conf import settings


class AuditCycle(models.Model):
    name = models.CharField(max_length=255)
    scope_department = models.ForeignKey(
        'organization.Department', null=True, blank=True,
        on_delete=models.SET_NULL, related_name='audit_cycles',
    )
    scope_location = models.CharField(max_length=255, blank=True)
    date_from = models.DateField()
    date_to = models.DateField()
    status = models.CharField(max_length=10, default='open')
    auditors = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name='audit_cycles')

    def __str__(self):
        return self.name


class AuditItem(models.Model):
    class Verification(models.TextChoices):
        PENDING = 'pending'
        VERIFIED = 'verified'
        MISSING = 'missing'
        DAMAGED = 'damaged'

    cycle = models.ForeignKey(AuditCycle, on_delete=models.CASCADE, related_name='items')
    asset = models.ForeignKey('assets.Asset', on_delete=models.PROTECT, related_name='audit_items')
    expected_location = models.CharField(max_length=255, blank=True)
    verification = models.CharField(
        max_length=10, choices=Verification.choices, default=Verification.PENDING,
    )
    notes = models.TextField(blank=True)
