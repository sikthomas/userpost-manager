from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Post, User
from .pagination import PostPagination
from .serializers import (
    PostCreateSerializer,
    PostSerializer,
    UserSerializer,
    UserWriteSerializer,
)


@api_view(["GET", "POST"])
def user_list(request):
    """
    GET  /api/users -- list all users (paginated)
    POST /api/users -- create a new user
    """
    if request.method == "GET":
        users = User.objects.all()

        paginator = PostPagination()
        page = paginator.paginate_queryset(users, request)
        serializer = UserSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    # POST
    serializer = UserWriteSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = serializer.save()
    output = UserSerializer(user)
    return Response(output.data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "PATCH", "DELETE"])
def user_detail(request, pk):
    """
    GET    /api/users/<id> -- a single user's detail
    PUT    /api/users/<id> -- full update of a user
    PATCH  /api/users/<id> -- partial update of a user
    DELETE /api/users/<id> -- delete a user (and their posts)
    """
    user = get_object_or_404(User, pk=pk)

    if request.method == "GET":
        serializer = UserSerializer(user)
        return Response(serializer.data)

    if request.method == "DELETE":
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    # PUT / PATCH
    partial = request.method == "PATCH"
    serializer = UserWriteSerializer(user, data=request.data, partial=partial)

    if not serializer.is_valid():
        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = serializer.save()
    output = UserSerializer(user)
    return Response(output.data)


@api_view(["GET", "POST"])
def user_posts(request, pk):
    """
    GET  /api/users/<id>/posts -- paginated list of a user's posts, newest first
    POST /api/users/<id>/posts -- create a new post for that user
    """
    user = get_object_or_404(User, pk=pk)

    if request.method == "GET":
        posts = Post.objects.filter(user=user)

        paginator = PostPagination()
        page = paginator.paginate_queryset(posts, request)
        serializer = PostSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    # POST
    serializer = PostCreateSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    post = serializer.save(user=user)
    output = PostSerializer(post)
    return Response(output.data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "PATCH", "DELETE"])
def post_detail(request, pk):
    """
    GET    /api/posts/<id> -- a single post's detail
    PUT    /api/posts/<id> -- full update of a post
    PATCH  /api/posts/<id> -- partial update of a post
    DELETE /api/posts/<id> -- delete a post
    """
    post = get_object_or_404(Post, pk=pk)

    if request.method == "GET":
        serializer = PostSerializer(post)
        return Response(serializer.data)

    if request.method == "DELETE":
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    # PUT / PATCH
    partial = request.method == "PATCH"
    serializer = PostCreateSerializer(post, data=request.data, partial=partial)

    if not serializer.is_valid():
        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    post = serializer.save()
    output = PostSerializer(post)
    return Response(output.data)
