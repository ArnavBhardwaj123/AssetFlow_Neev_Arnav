from rest_framework.routers import DefaultRouter
from .views import AllocationViewSet, TransferRequestViewSet

router = DefaultRouter()
router.register('allocations', AllocationViewSet)
router.register('transfer-requests', TransferRequestViewSet)

urlpatterns = router.urls
