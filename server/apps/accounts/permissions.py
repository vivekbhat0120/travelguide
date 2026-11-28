from rest_framework.permissions import BasePermission

from .models import User


class RolePermission(BasePermission):
    allowed_roles: tuple[str, ...] = ()

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.role in self.allowed_roles or user.is_superuser)
        )


class IsAdmin(RolePermission):
    allowed_roles = (User.Role.ADMIN,)


class IsResortOwner(RolePermission):
    allowed_roles = (User.Role.OWNER,)


class IsTraveler(RolePermission):
    allowed_roles = (User.Role.TRAVELER,)
