from rest_framework import serializers
from .models import Asset


class AssetListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Asset
        fields = [
            'id', 'tag', 'name', 'category', 'category_name', 'serial_number',
            'acquisition_date', 'acquisition_cost', 'condition', 'location',
            'is_bookable', 'status', 'department', 'created_at',
        ]
        read_only_fields = ['tag', 'created_at']

    def to_internal_value(self, data):
        data = data.copy()
        if 'category_id' in data and 'category' not in data:
            data['category'] = data.pop('category_id')
        return super().to_internal_value(data)


class AssetDetailSerializer(AssetListSerializer):
    allocation_history = serializers.SerializerMethodField()
    maintenance_history = serializers.SerializerMethodField()

    class Meta(AssetListSerializer.Meta):
        fields = AssetListSerializer.Meta.fields + ['allocation_history', 'maintenance_history']

    def get_allocation_history(self, obj):
        from allocations.serializers import AllocationReadSerializer
        return AllocationReadSerializer(obj.allocations.all().order_by('-id'), many=True).data

    def get_maintenance_history(self, obj):
        from maintenance.serializers import MaintenanceRequestSerializer
        return MaintenanceRequestSerializer(obj.maintenance_requests.all().order_by('-id'), many=True).data
