# Travel Guide — Server (Backend)

Django REST Framework foundation for the Travel Guide Platform.

## What is here

- `config/` — Django project settings, root URLs, ASGI/WSGI entry points, and a public health endpoint at `/api/v1/health/`.
- `apps/accounts/` — email-based custom user model with `traveler`, `owner`, and `admin` roles, registration, current-user endpoint, role permissions, and tests.

The registration endpoint never trusts a role sent by the client: new accounts are always created as travelers. Owner and admin accounts are assigned through backend workflows.

## Run locally

Use the Python environment from the repository root (or create your own):

```bash
cd server
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

To use PostgreSQL instead of the SQLite development default, set `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` as shown in `.env.example`, and install `psycopg[binary]`.

## API endpoints (current)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/v1/health/` | Public | Service health check |
| POST | `/api/v1/auth/register/` | Public | Create a traveler account |
| GET | `/api/v1/users/me/` | Authenticated | Get the current user |

## Tests

```bash
python manage.py test
```

## Structure

```text
server/
├── config/            # Project settings and URLs
├── apps/
│   └── accounts/      # User model, registration, permissions, tests
├── manage.py
└── requirements.txt
```
