from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from bookings.views import BookingViewSet
from allocations.views import AllocationViewSet

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('organization.urls')),
    path('api/', include('assets.urls')),
    path('api/', include('allocations.urls')),
    path('api/', include('bookings.urls')),
    path('api/', include('maintenance.urls')),
    path('api/', include('audits.urls')),
    path('api/', include('activity.urls')),
    path('api/', include('dashboard.urls')),
    path('api/assets/<int:asset_pk>/bookings/', BookingViewSet.as_view({'get': 'list'})),
    path('api/assets/<int:asset_pk>/allocations/', AllocationViewSet.as_view({'get': 'list'})),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
