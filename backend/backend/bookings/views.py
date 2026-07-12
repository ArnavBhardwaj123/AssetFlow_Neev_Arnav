from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from .models import Booking
from .serializers import BookingSerializer, BookingCreateSerializer


class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.select_related('resource').order_by('-created_at')

    def get_queryset(self):
        qs = super().get_queryset()
        asset_pk = self.kwargs.get('asset_pk')
        if asset_pk:
            qs = qs.filter(resource_id=asset_pk)
        return qs

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingCreateSerializer
        return BookingSerializer

    def create(self, request, *args, **kwargs):
        s = BookingCreateSerializer(data=request.data, context={'request': request})
        try:
            s.is_valid(raise_exception=True)
        except ValidationError as e:
            detail = e.detail
            if isinstance(detail, dict) and detail.get('__conflict'):
                return Response(
                    {'detail': detail['detail'], 'conflicting_booking': s.conflicting_booking},
                    status=status.HTTP_409_CONFLICT,
                )
            raise
        booking = s.save()
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        booking.status = 'cancelled'
        booking.save(update_fields=['status'])
        return Response(BookingSerializer(booking).data)
