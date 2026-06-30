# User Dashboard & Post Manager

A full-stack web application built for the FinnetTrust Full-Stack Developer assessment.

The application consists of:

* **Backend (`/server`)** — Django REST API responsible for user and post management
* **Frontend (`/client1`)** — React + Vite application providing a responsive user dashboard experience

The system allows users to:

* Browse a list of users
* View user profile details
* View posts for a selected user
* Create new posts without refreshing the page
* Experience loading, empty, and error states with responsive UI interactions

The application uses its own database and does not consume public APIs.

---

## Tech Stack

### Frontend

* React
* Vite
* CSS / Responsive UI

### Backend

* Django
* Django REST Framework

### Database

* Postgress

### Deployment

* Frontend: Vercel
* Backend: Render

---

## Project Structure

project-root/

├── client1/         # React frontend
├── server/         # Django REST API backend
├── README.md
└── ...

---

## Local Setup

### Prerequisites

Install:

* Python 3+
* Node.js
* npm

### 1. Start Backend

```bash
cd server

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt

# Creates database schema only
python manage.py migrate

# Optional: populate database with sample data
python manage.py seed_data

python manage.py runserver 8000
```

Backend runs at:

```text
https://userpost-manager-dgr2.onrender.com
```

---

### 2. Start Frontend

Open a second terminal:

```bash
cd client

npm install
npm run dev
```

Frontend runs at:

```text
https://userpost-manager.vercel.app/
```

By default, the frontend connects to:

```text
https://userpost-manager-dgr2.onrender.com/api
```

Configuration is available in:

```text
client/.env.development
```

---

## Seed Data

This project supports optional sample data generation.

Run:

```bash
python manage.py seed_data
```

This inserts:

* 5 sample users
* 2 sample posts per user

If seeding is skipped, the application starts with an empty database and users/posts can be created through the API.

---

## API Endpoints

```http
GET /api/users
```

Returns all users.

```http
GET /api/users/:userId/posts
```

Returns posts for a selected user.

```http
POST /api/users/:userId/posts
```

Creates a new post with validation.

Example request:

```json
{
  "title": "New Post",
  "body": "Post content"
}
```

---

## Deployment

Frontend and backend are deployed independently.

### Backend (Render)

Deployment instructions:

```text
server/README.md
```

### Frontend (Vercel)

Deployment instructions:

```text
client/README.md
```

After deployment:

* Set `CORS_ALLOWED_ORIGINS` on Render to include the frontend domain
* Set `VITE_API_BASE_URL` on Vercel to point to the backend API

---

## Additional Documentation

* `server/README.md` — API reference, architecture notes, backend deployment
* `client/README.md` — frontend structure, design decisions, deployment

---

## Live Demo

Frontend:

https://userpost-manager.vercel.app/

Repository:

https://github.com/sikthomas/userpost-manager
