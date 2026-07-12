from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    is_overdue = serializers.BooleanField(read_only=True)
    asset_name = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id', 'resource', 'asset_name', 'booked_by', 'start_time', 'end_time',
            'status', 'purpose', 'created_at', 'is_overdue',
        ]
        read_only_fields = ['booked_by', 'status', 'created_at']

    def get_asset_name(self, obj):
        return obj.resource.name if obj.resource_id else None


class BookingCreateSerializer(serializers.ModelSerializer):
    conflicting_booking = None

    class Meta:
        model = Booking
        fields = ['resource', 'start_time', 'end_time', 'purpose']

    def to_internal_value(self, data):
        data = data.copy()
        if 'asset_id' in data and 'resource' not in data:
            data['resource'] = data.pop('asset_id')
        if 'start_date' in data and 'start_time' not in data:
            data['start_time'] = data.pop('start_date') + 'T00:00:00Z'
        if 'end_date' in data and 'end_time' not in data:
            data['end_time'] = data.pop('end_date') + 'T23:59:59Z'
        return super().to_internal_value(data)

    def validate(self, data):
        resource = data['resource']
        start = data['start_time']
        end = data['end_time']
        if end <= start:
            raise serializers.ValidationError({'detail': 'end must be after start'})
        from django.db import transaction
        with transaction.atomic():
            conflict = Booking.objects.select_for_update().filter(
                resource=resource,
                status__in=['upcoming', 'ongoing'],
                start_time__lt=end,
                end_time__gt=start,
            ).first()
        if conflict:
            self.conflicting_booking = {
                'id': conflict.id,
                'start_time': conflict.start_time,
                'end_time': conflict.end_time,
                'booked_by': conflict.booked_by_id,
            }
            raise serializers.ValidationError({'detail': 'Resource already booked', '__conflict': True})
        return data

    def create(self, validated_data):
        validated_data['booked_by'] = self.context['request'].user
        return Booking.objects.create(**validated_data)
