# RapidRescue

A simple emergency assistance web app. People can report an emergency, share
their location on a map and track the status of their report. Administrators
review reports and update their status.

> **Prototype notice:** RapidRescue records reports only. It does not contact
> or dispatch real emergency services. In immediate danger, call **999** or
> **112** (Kenya).

## Features

- Sign in and registration with secure cookie-based authentication
- SOS button with a confirmation step to prevent accidental reports
- Report form with 5 categories, optional description and geolocation
- Interactive map (Leaflet and OpenStreetMap) with a draggable pin to correct the location
- Status tracking: Submitted, Under review, Assistance assigned, Resolved
- Admin dashboard with stats, recent reports, incidents map and status updates
- Responsive layout for phones, tablets and desktops

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, React Leaflet |
| Backend | Python, Flask, Flask-SQLAlchemy, Flask-JWT-Extended, Flask-Limiter, Flask-CORS |
| Database | SQLite (schema is PostgreSQL-ready) |

## Security

- Auth tokens in httpOnly cookies with CSRF protection (not localStorage)
- Passwords hashed with scrypt, strength rules, and generic login errors
- Rate limits on registration, login (per IP and per account) and report submission
- Tokens are revoked on logout
- Users can only read their own reports (other users' reports return 404)
- Admin role is checked in the database on every admin request
- Admins cannot sign up through the API, only via a CLI command
- Input validation, whitelisted categories and statuses, forward-only status changes
- Security headers, restricted CORS, and a production config check
- Automated security tests (pytest)

## Getting started

Requirements: Python 3.10+, Node 18+.

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `.env` and replace the secrets with random values:

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Create an admin account and start the server:

```bash
flask --app run create-admin you@example.com --name "Your Name"
flask --app run run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to Flask on port 5000.

### Tests

```bash
cd backend
pytest -q
```

## Project structure

```
rapidrescue/
├── backend/
│   ├── app/          # models, auth, reports, admin, validation, config
│   └── tests/        # security tests
└── frontend/
    └── src/
        ├── api/        # axios client
        ├── components/ # reusable UI
        ├── context/    # auth state
        ├── layouts/    # public and admin layouts
        ├── lib/        # helpers and constants
        └── pages/      # screens, including admin/
```

## Deploying

Use HTTPS, set `APP_ENV=production` and `COOKIE_SECURE=true`, use strong
unique secrets, run with gunicorn, use PostgreSQL, set `PROXY_COUNT=1` behind
one proxy, and serve the frontend and API from the same domain.

## Limitations

- Does not contact real emergency services and has no live responder tracking
- Location is shown as coordinates, with no address lookup
- Rate limits use in-memory storage, so use Redis for multiple servers

## Screenshots

Add screenshots of the welcome, home, report, status, map and admin screens here.