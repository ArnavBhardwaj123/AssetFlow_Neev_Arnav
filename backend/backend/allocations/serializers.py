from rest_framework import serializers
from .models import Allocation, TransferRequest


class AllocationReadSerializer(serializers.ModelSerializer):
    asset_name = serializers.SerializerMethodField()
    holder_type = serializers.SerializerMethodField()
    holder_id = serializers.SerializerMethodField()
    holder_name = serializers.SerializerMethodField()

    class Meta:
        model = Allocation
        fields = [
            'id', 'asset_id', 'asset_name', 'holder_type', 'holder_id', 'holder_name',
            'expected_return_date', 'returned_at', 'condition_notes', 'status', 'created_at',
        ]

    def get_asset_name(self, obj):
        return obj.asset.name if obj.asset_id else None

    def get_holder_type(self, obj):
        if obj.employee_id:
            return 'employee'
        if obj.department_id:
            return 'department'
        return None

    def get_holder_id(self, obj):
        return obj.employee_id or obj.department_id

    def get_holder_name(self, obj):
        holder = obj.employee or obj.department
        return holder.name if holder else None


class AllocationCreateSerializer(serializers.ModelSerializer):
    holder_type = serializers.ChoiceField(choices=['employee', 'department'], write_only=True)
    holder_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Allocation
        fields = ['asset', 'holder_type', 'holder_id', 'expected_return_date']

    def to_internal_value(self, data):
        data = data.copy()
        if 'asset_id' in data and 'asset' not in data:
            data['asset'] = data.pop('asset_id')
        if 'end_date' in data and 'expected_return_date' not in data:
            data['expected_return_date'] = data.pop('end_date')
        data.pop('start_date', None)
        return super().to_internal_value(data)

    def validate(self, data):
        asset = data['asset']
        existing = (
            Allocation.objects
            .filter(asset=asset, status='active')
            .select_related('employee', 'department')
            .first()
        )
        if existing:
            holder = existing.employee or existing.department
            raise serializers.ValidationError({
                'detail': 'Asset is already allocated',
                'current_holder': {
                    'type': 'employee' if existing.employee else 'department',
                    'id': holder.pk,
                    'name': getattr(holder, 'name', str(holder)),
                },
                'code': 'already_allocated',
            })
        return data

    def create(self, validated_data):
        holder_type = validated_data.pop('holder_type')
        holder_id = validated_data.pop('holder_id')
        if holder_type == 'employee':
            validated_data['employee_id'] = holder_id
        else:
            validated_data['department_id'] = holder_id
        allocation = Allocation.objects.create(**validated_data)
        allocation.asset.status = 'allocated'
        allocation.asset.save(update_fields=['status'])
        return allocation


class TransferRequestSerializer(serializers.ModelSerializer):
    asset_name = serializers.SerializerMethodField()
    to_holder_name = serializers.SerializerMethodField()

    class Meta:
        model = TransferRequest
        fields = [
            'id', 'asset', 'asset_name', 'to_holder_type', 'to_holder_id',
            'to_holder_name', 'reason', 'status', 'created_at',
        ]
        read_only_fields = ['status', 'created_at']

    def to_internal_value(self, data):
        data = data.copy()
        if 'asset_id' in data and 'asset' not in data:
            data['asset'] = data.pop('asset_id')
        return super().to_internal_value(data)

    def get_asset_name(self, obj):
        return obj.asset.name if obj.asset_id else None

    def get_to_holder_name(self, obj):
        if obj.to_holder_type == 'employee':
            from django.contrib.auth import get_user_model
            holder = get_user_model().objects.filter(pk=obj.to_holder_id).first()
        else:
            from organization.models import Department
            holder = Department.objects.filter(pk=obj.to_holder_id).first()
        return holder.name if holder else None

    def create(self, validated_data):
        validated_data['requested_by'] = self.context['request'].user
        return super().create(validated_data)
