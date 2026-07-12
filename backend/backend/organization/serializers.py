from rest_framework import serializers
from .models import Department, AssetCategory
from django.contrib.auth import get_user_model

User = get_user_model()


class DepartmentSerializer(serializers.ModelSerializer):
    head_id = serializers.PrimaryKeyRelatedField(
        source='head', queryset=User.objects.all(), required=False, allow_null=True,
    )
    head_name = serializers.SerializerMethodField()
    parent_department_id = serializers.PrimaryKeyRelatedField(
        source='parent_department', queryset=Department.objects.all(), required=False, allow_null=True,
    )

    class Meta:
        model = Department
        fields = ['id', 'name', 'head_id', 'head_name', 'parent_department_id', 'status']

    def get_head_name(self, obj):
        return obj.head.name if obj.head_id else None


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetCategory
        fields = ['id', 'name', 'description', 'extra_fields']


class EmployeeSerializer(serializers.ModelSerializer):
    department = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'department', 'status']

    def get_department(self, obj):
        if obj.department:
            return {'id': obj.department.id, 'name': obj.department.name}
        return None
