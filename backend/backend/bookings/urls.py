from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import BookingViewSet

router = DefaultRouter()
router.register('bookings', BookingViewSet)

urlpatterns = router.urls + [
    path('bookings/<int:pk>/cancel/', BookingViewSet.as_view({'post': 'cancel'})),
]
