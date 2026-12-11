import json
from pathlib import Path

from django.core.management.base import BaseCommand

from apps.maps.models import Destination


class Command(BaseCommand):
    help = "Import Sirsi destinations from GeoJSON"

    def handle(self, *args, **options):
        file_path = (
            Path(__file__).resolve().parents[4]
            / "data"
            / "sirsi_places.geojson"
        )

        with open(file_path, "r", encoding="utf-8") as file:
            geojson = json.load(file)

        imported = 0
        skipped = 0

        for feature in geojson.get("features", []):
            properties = feature.get("properties") or {}
            geometry = feature.get("geometry") or {}

            name = properties.get("name")
            coordinates = geometry.get("coordinates")

            if not name or not coordinates:
                skipped += 1
                continue

            if geometry.get("type") == "Point":
                longitude, latitude = coordinates[:2]

            elif geometry.get("type") in ("Polygon", "MultiPolygon"):
                center = feature.get("center")
                if not center:
                    skipped += 1
                    continue
                longitude, latitude = center[:2]

            else:
                skipped += 1
                continue

            osm_id = feature.get("id") or properties.get("@id")

            if not osm_id:
                skipped += 1
                continue

            Destination.objects.update_or_create(
                osm_id=osm_id,
                defaults={
                    "name": name,
                    "category": (
                        properties.get("tourism")
                        or properties.get("historic")
                        or properties.get("amenity")
                        or properties.get("natural")
                        or properties.get("leisure")
                        or "other"
                    ),
                    "latitude": latitude,
                    "longitude": longitude,
                    "properties": properties,
                },
            )

            imported += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Import completed! Processed: {imported}, Skipped: {skipped}"
            )
        )