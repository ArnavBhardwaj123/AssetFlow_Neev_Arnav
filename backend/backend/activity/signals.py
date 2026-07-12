from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.contenttypes.models import ContentType


def _log(sender_instance, action, message_fn):
    from .models import Notification, ActivityLog
    from django.contrib.auth import get_user_model
    User = get_user_model()

    ct = ContentType.objects.get_for_model(sender_instance)
    for user in User.objects.filter(is_active=True):
        Notification.objects.create(
            user=user,
            type=action,
            message=message_fn(),
            content_type=ct,
            object_id=sender_instance.pk,
        )
    ActivityLog.objects.create(
        action=action,
        entity_type=sender_instance.__class__.__name__,
        entity_id=sender_instance.pk,
        metadata={},
    )


@receiver(post_save, sender='allocations.Allocation')
def on_allocation(sender, instance, created, **kwargs):
    if created:
        _log(instance, 'allocation_created', lambda: f'Asset {instance.asset_id} allocated')


@receiver(post_save, sender='bookings.Booking')
def on_booking(sender, instance, created, **kwargs):
    if created:
        _log(instance, 'booking_created', lambda: f'Booking created for asset {instance.resource_id}')


@receiver(post_save, sender='maintenance.MaintenanceRequest')
def on_maintenance(sender, instance, created, **kwargs):
    if created:
        _log(instance, 'maintenance_request_created', lambda: f'Maintenance requested for asset {instance.asset_id}')


@receiver(post_save, sender='audits.AuditItem')
def on_audit_item(sender, instance, **kwargs):
    if instance.verification in ('missing', 'damaged'):
        _log(instance, f'audit_item_{instance.verification}', lambda: f'Asset {instance.asset_id} marked {instance.verification}')
