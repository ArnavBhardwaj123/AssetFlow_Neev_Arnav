from django.db import models
from django.conf import settings


class Department(models.Model):
    name = models.CharField(max_length=255)
    head = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True,
        on_delete=models.SET_NULL, related_name='headed_departments',
    )
    parent_department = models.ForeignKey(
        'self', null=True, blank=True,
        on_delete=models.SET_NULL, related_name='sub_departments',
    )
    status = models.CharField(max_length=20, default='active')

    def __str__(self):
        return self.name


class AssetCategory(models.Model):
    name = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    extra_fields = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return self.name
