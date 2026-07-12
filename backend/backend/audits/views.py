from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from assets.models import Asset
from .models import AuditCycle, AuditItem
from .serializers import AuditCycleSerializer, AuditItemSerializer


class AuditCycleViewSet(viewsets.ModelViewSet):
    queryset = AuditCycle.objects.prefetch_related('items', 'auditors').all()
    serializer_class = AuditCycleSerializer

    def perform_create(self, serializer):
        cycle = serializer.save()
        assets = Asset.objects.all()
        if cycle.scope_department:
            assets = assets.filter(department=cycle.scope_department)
        if cycle.scope_location:
            assets = assets.filter(location__icontains=cycle.scope_location)
        AuditItem.objects.bulk_create([
            AuditItem(cycle=cycle, asset=a, expected_location=a.location)
            for a in assets
        ])

    @action(detail=True, methods=['post'], url_path='items/(?P<item_id>[^/.]+)/verify')
    def verify_item(self, request, pk=None, item_id=None):
        cycle = self.get_object()
        if cycle.status == 'closed':
            return Response({'detail': 'Cycle is closed'}, status=status.HTTP_400_BAD_REQUEST)
        item = AuditItem.objects.get(pk=item_id, cycle=cycle)
        s = AuditItemSerializer(item, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response(s.data)

    @action(detail=True, methods=['post'])
    def close(self, request, pk=None):
        cycle = self.get_object()
        if cycle.status == 'closed':
            return Response({'detail': 'Already closed'}, status=status.HTTP_400_BAD_REQUEST)
        with transaction.atomic():
            cycle.status = 'closed'
            cycle.save(update_fields=['status'])
            missing = AuditItem.objects.filter(cycle=cycle, verification='missing').select_related('asset')
            for item in missing:
                item.asset.status = 'lost'
                item.asset.save(update_fields=['status'])
        return Response(AuditCycleSerializer(cycle).data)
