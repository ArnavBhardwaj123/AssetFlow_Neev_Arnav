from rest_framework import serializers
from .models import MaintenanceRequest


class MaintenanceRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceRequest
        fields = [
            'id', 'asset', 'reported_by', 'issue_description', 'priority',
            'photo', 'status', 'technician_name', 'created_at', 'updated_at',
        ]
        read_only_fields = ['reported_by', 'status', 'created_at', 'updated_at']

    def to_internal_value(self, data):
        data = data.copy()
        if 'asset_id' in data and 'asset' not in data:
            data['asset'] = data.pop('asset_id')
        if 'issue' in data and 'issue_description' not in data:
            data['issue_description'] = data.pop('issue')
        return super().to_internal_value(data)

    def create(self, validated_data):
        validated_data['reported_by'] = self.context['request'].user
        return super().create(validated_data)
