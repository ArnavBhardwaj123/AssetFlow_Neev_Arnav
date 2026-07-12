from rest_framework import serializers
from .models import Department, AssetCategory
from django.contrib.auth import get_user_model

User = get_user_model()


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'name', 'head_id', 'parent_department_id', 'status']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetCategory
        fields = ['id', 'name', 'extra_fields']


class EmployeeSerializer(serializers.ModelSerializer):
    department = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'role', 'department', 'status']

    def get_department(self, obj):
        if obj.department:
            return {'id': obj.department.id, 'name': obj.department.name}
        return None
