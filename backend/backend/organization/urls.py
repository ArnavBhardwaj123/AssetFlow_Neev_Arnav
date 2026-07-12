from rest_framework.routers import DefaultRouter
from .views import DepartmentViewSet, CategoryViewSet, EmployeeViewSet

router = DefaultRouter()
router.register('departments', DepartmentViewSet)
router.register('categories', CategoryViewSet)
router.register('employees', EmployeeViewSet, basename='employee')

urlpatterns = router.urls
