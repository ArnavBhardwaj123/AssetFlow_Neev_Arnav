import django_filters
from .models import Asset


class AssetFilter(django_filters.FilterSet):
    class Meta:
        model = Asset
        fields = {
            'category': ['exact'],
            'status': ['exact'],
            'department': ['exact'],
            'location': ['icontains'],
        }
