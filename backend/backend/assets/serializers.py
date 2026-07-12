from rest_framework import serializers
from organization.models import AssetCategory
from .models import Asset


class AssetListSerializer(serializers.ModelSerializer):
    category = serializers.SerializerMethodField()
    category_id = serializers.PrimaryKeyRelatedField(
        source='category', queryset=AssetCategory.objects.all(), write_only=True, required=True,
    )
    acquisition_date = serializers.DateField(required=True)

    class Meta:
        model = Asset
        fields = [
            'id', 'tag', 'name', 'category', 'category_id', 'serial_number',
            'acquisition_date', 'acquisition_cost', 'condition', 'location',
            'is_bookable', 'status', 'department', 'created_at',
        ]
        read_only_fields = ['tag', 'created_at']

    def get_category(self, obj):
        return obj.category.name if obj.category_id else None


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
