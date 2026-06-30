from rest_framework import serializers

from .models import Post, User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "email",
            "company_name",
            "address_city",
            "address_street",
        ]


class UserWriteSerializer(serializers.ModelSerializer):
    """Used for validating + creating/updating a user from client input."""

    name = serializers.CharField(
        min_length=2,
        max_length=255,
        error_messages={
            "blank": "Name cannot be empty.",
            "min_length": "Name must be at least 2 characters long.",
            "required": "Name is required.",
        },
    )
    email = serializers.EmailField(
        error_messages={
            "blank": "Email cannot be empty.",
            "invalid": "Enter a valid email address.",
            "required": "Email is required.",
        },
    )

    class Meta:
        model = User
        fields = [
            "name",
            "email",
            "company_name",
            "address_city",
            "address_street",
        ]

    def validate_email(self, value):
        queryset = User.objects.filter(email__iexact=value)
        if self.instance is not None:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value


class PostSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = ["id", "user", "title", "body", "created_at"]
        read_only_fields = ["id", "user", "created_at"]


class PostCreateSerializer(serializers.ModelSerializer):
    """Used for validating + creating/updating a post for a given user.

    `user` is set explicitly in the view (from the URL), not from
    client input, so it is excluded here and only title/body are validated.
    """

    title = serializers.CharField(
        min_length=3,
        max_length=255,
        error_messages={
            "blank": "Title cannot be empty.",
            "min_length": "Title must be at least 3 characters long.",
            "required": "Title is required.",
        },
    )
    body = serializers.CharField(
        min_length=10,
        error_messages={
            "blank": "Body cannot be empty.",
            "min_length": "Body must be at least 10 characters long.",
            "required": "Body is required.",
        },
    )

    class Meta:
        model = Post
        fields = ["title", "body"]
