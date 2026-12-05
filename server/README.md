# Travel Guide — Server (Backend)

Django REST Framework backend for the Travel Guide Platform.

## Run locally

```bash
cd server
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_initial_data
python manage.py runserver
```

Interactive API docs are available at `http://127.0.0.1:8000/api/v1/docs/` (OpenAPI schema at `/api/v1/schema/`).

To use PostgreSQL instead of the SQLite development default, set `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` as shown in `.env.example`, and install `psycopg[binary]`.

## API endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/v1/health/` | Public | Service health check |
| GET | `/api/v1/docs/` | Public | Swagger UI API documentation |
| GET | `/api/v1/search/` | Public | Global search (`?q=`, `?category=`, `?location=`) |
| POST | `/api/v1/auth/register/` | Public | Create a traveler account |
| POST | `/api/v1/auth/login/` | Public | Log in with email and password |
| POST | `/api/v1/auth/logout/` | Authenticated | Log out current session |
| GET / PATCH | `/api/v1/users/me/` | Authenticated | View or update current user |
| GET / PUT / PATCH | `/api/v1/users/me/preferences/` | Authenticated | View or update traveler preferences |
| GET / POST | `/api/v1/categories/` | Public GET / Admin POST | List or create travel categories |
| GET / PATCH / DELETE | `/api/v1/categories/{slug}/` | Public GET / Admin write | Category details |
| GET / POST | `/api/v1/destinations/` | Public GET / Admin POST | Paginated destinations with filters |
| GET / PATCH / DELETE | `/api/v1/destinations/{slug}/` | Public GET / Admin write | Destination details |
| GET | `/api/v1/resorts/` | Public | List approved, published resorts |
| GET | `/api/v1/resorts/{slug}/` | Public | Public QR resort guide |
| GET / POST | `/api/v1/owner/resorts/` | Resort Owner | List or submit own resorts |
| GET / PATCH / DELETE | `/api/v1/owner/resorts/{slug}/` | Resort Owner (own) | Manage own resort |
| GET / POST | `/api/v1/owner/resorts/{slug}/services/` | Resort Owner (own) | Manage own resort services |
| GET | `/api/v1/owner/resorts/{slug}/qr/download/` | Resort Owner (own) | Download QR (`?file_format=png\|svg`) |
| GET | `/api/v1/admin/resorts/` | Admin | List all resorts across statuses |
| POST | `/api/v1/admin/resorts/{slug}/approval/` | Admin | Approve/reject/suspend resort & generate QR |
| POST | `/api/v1/admin/resorts/{slug}/qr/regenerate/` | Admin | Regenerate resort QR code |
| POST | `/api/v1/admin/resorts/{slug}/qr/deactivate/` | Admin | Deactivate resort QR code |
| GET | `/api/v1/admin/resorts/{slug}/qr/download/` | Admin | Download QR (`?file_format=png\|svg`) |
| POST | `/api/v1/recommendations/` | Public | Rule-based destination recommendations |
| POST | `/api/v1/itineraries/generate/` | Public | Stateless trip plan preview |
| GET / POST | `/api/v1/itineraries/` | Authenticated | List or save itineraries |
| GET / PATCH / DELETE | `/api/v1/itineraries/{id}/` | Authenticated (own) | View, edit/reorder, or delete itinerary |
| GET / POST | `/api/v1/favorites/` | Authenticated | List or add favorite destinations/resorts |
| DELETE | `/api/v1/favorites/{id}/` | Authenticated (own) | Remove favorite |

## Tests

```bash
python manage.py test
```
