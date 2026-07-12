from rest_framework.permissions import BasePermission


class IsAppAdmin(BasePermission):
    """Checks the app's own role field, not Django's is_staff flag."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')
