from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SkillViewSet, ProjectViewSet, ContactCreateView

router = DefaultRouter()
router.register("skills", SkillViewSet)
router.register("projects", ProjectViewSet, basename="project")

urlpatterns = [
    path("", include(router.urls)),
    path("contact/", ContactCreateView.as_view(), name="contact"),
]
