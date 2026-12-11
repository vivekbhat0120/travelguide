from django.db import models


class Destination(models.Model):
    osm_id = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=100, blank=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    properties = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return self.name