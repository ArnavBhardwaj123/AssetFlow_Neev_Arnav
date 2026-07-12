from rest_framework import serializers
from .models import Allocation, TransferRequest


class AllocationReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Allocation
        fields = [
            'id', 'asset_id', 'employee_id', 'department_id',
            'expected_return_date', 'returned_at', 'condition_notes', 'status', 'created_at',
        ]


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
    class Meta:
        model = TransferRequest
        fields = ['id', 'asset', 'to_holder_type', 'to_holder_id', 'reason', 'status', 'created_at']
        read_only_fields = ['status', 'created_at']

    def to_internal_value(self, data):
        data = data.copy()
        if 'asset_id' in data and 'asset' not in data:
            data['asset'] = data.pop('asset_id')
        return super().to_internal_value(data)

    def create(self, validated_data):
        validated_data['requested_by'] = self.context['request'].user
        return super().create(validated_data)
