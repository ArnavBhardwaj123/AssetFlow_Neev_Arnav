from rest_framework.routers import DefaultRouter
from .views import AuditCycleViewSet

router = DefaultRouter()
router.register('audit-cycles', AuditCycleViewSet)

urlpatterns = router.urls
