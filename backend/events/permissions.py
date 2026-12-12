
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):

    def has_permission(self, request, view):

        # Anyone can view events
        if request.method in SAFE_METHODS:
            return True

        # Only authenticated admins can create, update or delete
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'ADMIN'
        )
