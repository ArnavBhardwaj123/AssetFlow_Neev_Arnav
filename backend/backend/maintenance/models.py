from django.db import models
from django.conf import settings

ALLOWED_TRANSITIONS = {
    'pending': ['approved', 'rejected'],
    'approved': ['technician_assigned'],
    'technician_assigned': ['in_progress'],
    'in_progress': ['resolved'],
    'rejected': [],
    'resolved': [],
}

ACTION_TO_STATUS = {
    'approve': 'approved',
    'reject': 'rejected',
    'assign_technician': 'technician_assigned',
    'start_progress': 'in_progress',
    'resolve': 'resolved',
}


class MaintenanceRequest(models.Model):
    class Priority(models.TextChoices):
        LOW = 'low'
        MEDIUM = 'medium'
        HIGH = 'high'
        CRITICAL = 'critical'

    class Status(models.TextChoices):
        PENDING = 'pending'
        APPROVED = 'approved'
        REJECTED = 'rejected'
        TECHNICIAN_ASSIGNED = 'technician_assigned'
        IN_PROGRESS = 'in_progress'
        RESOLVED = 'resolved'

    asset = models.ForeignKey(
        'assets.Asset', on_delete=models.PROTECT, related_name='maintenance_requests',
    )
    reported_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='maintenance_requests',
    )
    issue_description = models.TextField()
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    photo = models.ImageField(upload_to='maintenance/', null=True, blank=True)
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.PENDING)
    technician_name = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def transition(self, action, technician_name=None):
        target = ACTION_TO_STATUS.get(action)
        if not target:
            raise ValueError(f'Unknown action: {action}')
        if target not in ALLOWED_TRANSITIONS.get(self.status, []):
            raise ValueError(f'Cannot go from {self.status} to {target}')
        self.status = target
        if technician_name:
            self.technician_name = technician_name
        if target == 'approved':
            self.asset.status = 'under_maintenance'
            self.asset.save(update_fields=['status'])
        if target == 'resolved':
            self.asset.status = 'available'
            self.asset.save(update_fields=['status'])
        self.save()
