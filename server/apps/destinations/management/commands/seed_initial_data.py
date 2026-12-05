from django.core.management.base import BaseCommand
from django.db import transaction

from apps.categories.models import Category
from apps.destinations.models import Destination

INITIAL_CATEGORIES = [
    {"slug": "waterfalls", "name": "Waterfalls", "icon": "droplets", "sort_order": 1},
    {"slug": "trekking", "name": "Trekking", "icon": "mountain", "sort_order": 2},
    {"slug": "temples", "name": "Temples", "icon": "temple", "sort_order": 3},
    {"slug": "beaches", "name": "Beaches", "icon": "sun", "sort_order": 4},
    {"slug": "hill-stations", "name": "Hill stations", "icon": "mountain", "sort_order": 5},
    {"slug": "wildlife-nature", "name": "Wildlife and nature", "icon": "leaf", "sort_order": 6},
    {"slug": "adventure", "name": "Adventure activities", "icon": "route", "sort_order": 7},
    {"slug": "historical", "name": "Historical places", "icon": "compass", "sort_order": 8},
    {"slug": "family", "name": "Family attractions", "icon": "users", "sort_order": 9},
    {"slug": "lakes-viewpoints", "name": "Lakes and viewpoints", "icon": "sparkles", "sort_order": 10},
]

INITIAL_DESTINATIONS = [
    {
        "slug": "sirsi-marikamba",
        "name": "Marikamba Temple",
        "district": "Uttara Kannada",
        "area_label": "2 km from Sirsi",
        "description": "The town's most loved temple, known for its carved pillars and annual car festival.",
        "styles": ["culture", "family"],
        "categories": ["temples", "historical", "family"],
        "visit_minutes": 60,
        "best_time": "Morning",
        "latitude": "14.769900",
        "longitude": "74.847200",
        "map_query": "Marikamba Temple, Sirsi, Karnataka",
    },
    {
        "slug": "yana-rocks",
        "name": "Yana Rocks",
        "district": "Uttara Kannada",
        "area_label": "40 km from Sirsi",
        "description": "Towering black limestone cliffs with a short forest walk and a temple at the base.",
        "styles": ["nature", "adventure", "culture"],
        "categories": ["trekking", "temples", "wildlife-nature", "adventure"],
        "visit_minutes": 150,
        "best_time": "Early morning",
        "latitude": "14.861700",
        "longitude": "74.755600",
        "map_query": "Yana Rocks, Uttara Kannada, Karnataka",
    },
    {
        "slug": "unchalli",
        "name": "Unchalli Falls",
        "district": "Uttara Kannada",
        "area_label": "35 km from Sirsi",
        "description": "A 116-metre cascade on the Aghanashini River, reached by a short forest trail.",
        "styles": ["nature", "adventure"],
        "categories": ["waterfalls", "trekking", "wildlife-nature"],
        "visit_minutes": 150,
        "best_time": "Morning",
        "latitude": "14.409400",
        "longitude": "74.747500",
        "map_query": "Unchalli Falls, Heggarne, Uttara Kannada, Karnataka",
    },
    {
        "slug": "katagada",
        "name": "Katagada Waterfalls",
        "district": "Uttara Kannada",
        "area_label": "Katagada, 16 km",
        "description": "A quiet woodland stream and cascading falls, ideal for an unhurried half day.",
        "styles": ["nature", "relax", "family"],
        "categories": ["waterfalls", "wildlife-nature", "family"],
        "visit_minutes": 120,
        "best_time": "Morning",
        "latitude": "14.802300",
        "longitude": "74.713400",
        "map_query": "Katagada Waterfalls, Sirsi, Karnataka",
    },
    {
        "slug": "dandeli",
        "name": "Dandeli Forest",
        "district": "Uttara Kannada",
        "area_label": "Dandeli, 42 km",
        "description": "Dense evergreen forest, river views and easy nature trails for a slower pace.",
        "styles": ["nature", "adventure", "family"],
        "categories": ["wildlife-nature", "adventure", "family"],
        "visit_minutes": 240,
        "best_time": "Morning",
        "latitude": "15.029700",
        "longitude": "74.619600",
        "map_query": "Dandeli Wildlife Sanctuary, Karnataka",
    },
    {
        "slug": "jog-falls",
        "name": "Jog Falls",
        "district": "Shivamogga",
        "area_label": "Sagara, 62 km",
        "description": "One of India's tallest waterfalls, best viewed from the stepped viewpoint.",
        "styles": ["nature", "adventure"],
        "categories": ["waterfalls", "lakes-viewpoints"],
        "visit_minutes": 150,
        "best_time": "Morning",
        "latitude": "14.230800",
        "longitude": "74.657700",
        "map_query": "Jog Falls, Shivamogga district, Karnataka",
    },
    {
        "slug": "gokarna",
        "name": "Gokarna Beach",
        "district": "Uttara Kannada",
        "area_label": "Gokarna, 58 km",
        "description": "A laid-back coastal town with clean beaches and a famous seaside temple.",
        "styles": ["relax", "culture", "food"],
        "categories": ["beaches", "temples"],
        "visit_minutes": 240,
        "best_time": "Afternoon",
        "latitude": "14.497800",
        "longitude": "74.315100",
        "map_query": "Gokarna Beach, Karnataka",
    },
    {
        "slug": "murudeshwar",
        "name": "Murudeshwar Temple",
        "district": "Uttara Kannada",
        "area_label": "Murudeshwar, 78 km",
        "description": "A seaside temple with a towering Shiva statue and sweeping Arabian Sea views.",
        "styles": ["culture", "family", "food"],
        "categories": ["temples", "beaches", "family"],
        "visit_minutes": 150,
        "best_time": "Morning",
        "latitude": "14.091100",
        "longitude": "74.650900",
        "map_query": "Murudeshwar Temple, Karnataka",
    },
    {
        "slug": "kumta",
        "name": "Kumta Coast",
        "district": "Uttara Kannada",
        "area_label": "Kumta, 52 km",
        "description": "A small harbour town with fresh seafood and a quiet stretch of coastline.",
        "styles": ["food", "relax"],
        "categories": ["beaches", "lakes-viewpoints"],
        "visit_minutes": 120,
        "best_time": "Evening",
        "latitude": "14.515600",
        "longitude": "74.396200",
        "map_query": "Kumta Beach, Uttara Kannada, Karnataka",
    },
]


class Command(BaseCommand):
    help = "Seed initial travel categories and destinations."

    @transaction.atomic
    def handle(self, *args, **options):
        category_map = {}
        for item in INITIAL_CATEGORIES:
            cat, _ = Category.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "name": item["name"],
                    "icon": item["icon"],
                    "sort_order": item["sort_order"],
                    "is_active": True,
                },
            )
            category_map[cat.slug] = cat

        for item in INITIAL_DESTINATIONS:
            cat_slugs = item["categories"]
            defaults = {k: v for k, v in item.items() if k not in {"slug", "categories"}}
            dest, _ = Destination.objects.update_or_create(
                slug=item["slug"],
                defaults=defaults,
            )
            dest.categories.set([category_map[slug] for slug in cat_slugs if slug in category_map])

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(category_map)} categories and {len(INITIAL_DESTINATIONS)} destinations."
            )
        )
