from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import AuditCycle, AuditItem

User = get_user_model()


class AuditItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditItem
        fields = ['id', 'cycle', 'asset', 'expected_location', 'verification', 'notes']
        read_only_fields = ['cycle', 'asset']


class AuditCycleSerializer(serializers.ModelSerializer):
    auditor_ids = serializers.PrimaryKeyRelatedField(
        many=True, source='auditors', queryset=User.objects.all(),
        write_only=True, required=False,
    )
    items = AuditItemSerializer(many=True, read_only=True)

    class Meta:
        model = AuditCycle
        fields = [
            'id', 'name', 'scope_department', 'scope_location',
            'date_from', 'date_to', 'status', 'auditor_ids', 'items',
        ]
        read_only_fields = ['status']

    def to_internal_value(self, data):
        data = data.copy()
        if 'start_date' in data and 'date_from' not in data:
            data['date_from'] = data.pop('start_date')
        if 'end_date' in data and 'date_to' not in data:
            data['date_to'] = data.pop('end_date')
        return super().to_internal_value(data)
