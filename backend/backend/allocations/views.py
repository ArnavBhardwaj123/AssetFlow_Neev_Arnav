from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.utils import timezone
from django.db import transaction
from .models import Allocation, TransferRequest
from .serializers import AllocationReadSerializer, AllocationCreateSerializer, TransferRequestSerializer


class AllocationViewSet(viewsets.ModelViewSet):
    queryset = Allocation.objects.select_related('asset', 'employee', 'department').order_by('-created_at')

    def get_queryset(self):
        qs = super().get_queryset()
        asset_pk = self.kwargs.get('asset_pk')
        if asset_pk:
            # Full history (active + returned) when viewing a specific asset's record.
            return qs.filter(asset_id=asset_pk)
        if self.action == 'list':
            status_param = self.request.query_params.get('status', 'active')
            if status_param != 'all':
                qs = qs.filter(status=status_param)
        return qs

    def get_serializer_class(self):
        if self.action == 'create':
            return AllocationCreateSerializer
        return AllocationReadSerializer

    def create(self, request, *args, **kwargs):
        s = AllocationCreateSerializer(data=request.data)
        try:
            s.is_valid(raise_exception=True)
        except ValidationError as e:
            detail = e.detail
            if isinstance(detail, dict) and detail.get('code') == 'already_allocated':
                return Response(
                    {'detail': detail.get('detail'), 'current_holder': detail.get('current_holder')},
                    status=status.HTTP_409_CONFLICT,
                )
            raise
        allocation = s.save()
        return Response(AllocationReadSerializer(allocation).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='return')
    def returning(self, request, pk=None):
        allocation = self.get_object()
        allocation.returned_at = timezone.now()
        allocation.status = 'returned'
        allocation.condition_notes = request.data.get('condition_notes', '')
        allocation.save(update_fields=['returned_at', 'status', 'condition_notes'])
        allocation.asset.status = 'available'
        allocation.asset.save(update_fields=['status'])
        return Response(AllocationReadSerializer(allocation).data)


class TransferRequestViewSet(viewsets.ModelViewSet):
    queryset = TransferRequest.objects.select_related('asset').order_by('-created_at')
    serializer_class = TransferRequestSerializer

    def create(self, request, *args, **kwargs):
        s = TransferRequestSerializer(data=request.data, context={'request': request})
        s.is_valid(raise_exception=True)
        obj = s.save()
        return Response(TransferRequestSerializer(obj).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        tr = self.get_object()
        if tr.status != 'pending':
            return Response({'detail': 'Not pending'}, status=status.HTTP_400_BAD_REQUEST)
        with transaction.atomic():
            Allocation.objects.filter(asset=tr.asset, status='active').update(
                status='returned', returned_at=timezone.now()
            )
            kw = {'asset': tr.asset}
            if tr.to_holder_type == 'employee':
                kw['employee_id'] = tr.to_holder_id
            else:
                kw['department_id'] = tr.to_holder_id
            Allocation.objects.create(**kw)
            tr.status = 'approved'
            tr.save(update_fields=['status'])
        return Response(TransferRequestSerializer(tr).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        tr = self.get_object()
        tr.status = 'rejected'
        tr.save(update_fields=['status'])
        return Response(TransferRequestSerializer(tr).data)
