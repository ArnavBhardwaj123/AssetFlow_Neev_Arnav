from django.db import models
from django.conf import settings
from django.db.models import Q


class Allocation(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'active'
        RETURNED = 'returned'

    asset = models.ForeignKey(
        'assets.Asset', on_delete=models.PROTECT, related_name='allocations',
    )
    employee = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True,
        on_delete=models.SET_NULL, related_name='allocations',
    )
    department = models.ForeignKey(
        'organization.Department', null=True, blank=True,
        on_delete=models.SET_NULL, related_name='allocations',
    )
    expected_return_date = models.DateField(null=True, blank=True)
    returned_at = models.DateTimeField(null=True, blank=True)
    condition_notes = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['asset'],
                condition=Q(status='active'),
                name='one_active_allocation_per_asset',
            ),
            models.CheckConstraint(
                check=(
                    Q(employee__isnull=False, department__isnull=True) |
                    Q(employee__isnull=True, department__isnull=False)
                ),
                name='allocation_exactly_one_holder',
            ),
        ]


class TransferRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending'
        APPROVED = 'approved'
        REJECTED = 'rejected'

    asset = models.ForeignKey(
        'assets.Asset', on_delete=models.PROTECT, related_name='transfer_requests',
    )
    requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='transfer_requests',
    )
    to_holder_type = models.CharField(max_length=20)
    to_holder_id = models.IntegerField()
    reason = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
