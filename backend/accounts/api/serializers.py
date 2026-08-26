from djoser.serializers import (
    UserCreatePasswordRetypeSerializer as BaseUserCreatePasswordRetypeSerializer,
    UserCreateSerializer as BaseUserCreateSerializer,
    UserSerializer as BaseUserSerializer,
)

from accounts.models import User


class UserSerializer(BaseUserSerializer):

    class Meta(BaseUserSerializer.Meta):
        model = User

        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "role",
            "is_active",
        ]

        read_only_fields = [
            "id",
            "email",
            "role",
            "is_active",
        ]


class UserCreateSerializer(
    BaseUserCreateSerializer
):

    class Meta(BaseUserCreateSerializer.Meta):
        model = User

        fields = [
            "id",
            "email",
            "password",
            "first_name",
            "last_name",
        ]


class UserCreatePasswordRetypeSerializer(
    BaseUserCreatePasswordRetypeSerializer
):

    class Meta(
        BaseUserCreatePasswordRetypeSerializer.Meta
    ):
        model = User

        fields = [
            "id",
            "email",
            "password",
            "first_name",
            "last_name",
        ]
