from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import NotificationViewSet, ActivityLogView

router = DefaultRouter()
router.register('notifications', NotificationViewSet, basename='notification')

urlpatterns = router.urls + [
    path('activity-log/', ActivityLogView.as_view()),
    path('notifications/<int:pk>/read/', NotificationViewSet.as_view({'post': 'read'})),
]
