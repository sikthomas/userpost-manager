from django.urls import path

from . import views

urlpatterns = [
    path("users", views.user_list, name="user-list"),
    path("users/<int:pk>", views.user_detail, name="user-detail"),
    path("users/<int:pk>/posts", views.user_posts, name="user-posts"),
    path("posts/<int:pk>", views.post_detail, name="post-detail"),
]
