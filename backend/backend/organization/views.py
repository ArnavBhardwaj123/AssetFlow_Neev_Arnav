from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from django.contrib.auth import get_user_model
from .models import Department, AssetCategory
from .serializers import DepartmentSerializer, CategorySerializer, EmployeeSerializer

User = get_user_model()

ROLE_ALIASES = {
    'user': 'employee',
    'employee': 'employee',
    'manager': 'asset_manager',
    'asset_manager': 'asset_manager',
    'department_head': 'department_head',
    'admin': 'admin',
}


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.order_by('name')
    serializer_class = DepartmentSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = AssetCategory.objects.order_by('name')
    serializer_class = CategorySerializer


class EmployeeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EmployeeSerializer

    def get_queryset(self):
        qs = User.objects.filter(is_superuser=False).order_by('name')
        dept = self.request.query_params.get('department')
        role = self.request.query_params.get('role')
        stat = self.request.query_params.get('status')
        if dept:
            qs = qs.filter(department_id=dept)
        if role:
            qs = qs.filter(role=role)
        if stat:
            qs = qs.filter(status=stat)
        return qs

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def promote(self, request, pk=None):
        user = self.get_object()
        raw = request.data.get('role', '')
        role = ROLE_ALIASES.get(raw)
        if not role:
            return Response(
                {'detail': f'Invalid role "{raw}". Use: user, manager, department_head, admin'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.role = role
        user.save(update_fields=['role'])
        return Response(EmployeeSerializer(user).data)
