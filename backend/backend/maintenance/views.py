from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import MaintenanceRequest
from .serializers import MaintenanceRequestSerializer


class MaintenanceRequestViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceRequest.objects.select_related('asset').order_by('-created_at')
    serializer_class = MaintenanceRequestSerializer

    def perform_create(self, serializer):
        serializer.save(reported_by=self.request.user)

    @action(detail=True, methods=['post'])
    def transition(self, request, pk=None):
        mr = self.get_object()
        act = request.data.get('action')
        technician = request.data.get('technician_name')
        try:
            mr.transition(act, technician_name=technician)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(MaintenanceRequestSerializer(mr).data)
