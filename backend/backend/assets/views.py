from rest_framework import viewsets
from rest_framework.filters import SearchFilter
from django_filters.rest_framework import DjangoFilterBackend
from .models import Asset
from .serializers import AssetListSerializer, AssetDetailSerializer
from .filters import AssetFilter


class AssetViewSet(viewsets.ModelViewSet):
    queryset = Asset.objects.select_related('category', 'department').order_by('-created_at')
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_class = AssetFilter
    search_fields = ['name', 'tag', 'serial_number']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return AssetDetailSerializer
        return AssetListSerializer
