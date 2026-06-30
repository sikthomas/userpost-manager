# User Dashboard & Post Manager

A small full-stack app: a Django REST API backend (`/server`) and a React
(Vite) frontend (`/client`). Beyond the original brief (browse users, view
their posts, create new posts), the app now supports full CRUD — create,
read, update, and delete — for both **Users** and **Posts**, end to end
from the UI. Works against your own database — migrations only create the
schema, with an optional command to add sample data for trying out the API
and frontend.

## Quick start

```bash
# 1. Backend
cd server
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate        # creates schema only -- no data is inserted
python manage.py seed_data      # optional: adds 5 sample users with 4 posts each
python manage.py runserver 8000

# 2. Frontend (in a second terminal)
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend talks to the backend at
`http://127.0.0.1:8000/api` by default (see `client/.env.development`).

Each folder has its own README with full details:

- [`server/README.md`](server/README.md) — API reference, seeding,
  architecture notes, Render deployment
- [`client/README.md`](client/README.md) — project structure, design
  decisions, Vercel deployment

## Deploying

The two halves deploy independently:

- **Backend → Render**: see `server/README.md` → "Deploying to Render"
- **Frontend → Vercel**: see `client/README.md` → "Deploying to Vercel"

After both are live, update `CORS_ALLOWED_ORIGINS` on Render to include
your Vercel domain, and `VITE_API_BASE_URL` on Vercel to point at your
Render domain.
