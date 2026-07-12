from rest_framework import serializers
from .models import Notification, ActivityLog


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'type', 'message', 'is_read', 'created_at', 'object_id', 'content_type']


class ActivityLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = ['id', 'actor', 'actor_name', 'action', 'entity_type', 'entity_id', 'metadata', 'created_at']

    def get_actor_name(self, obj):
        return obj.actor.name if obj.actor_id else 'System'
