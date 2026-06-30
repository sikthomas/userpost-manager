# User Dashboard & Post Manager — Frontend

React (Vite) single-page app that consumes the Django REST API in `/server`.
Plain CSS (no framework) for full control over the small design system.

## Setup (local)

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173` and expects the backend at
`http://127.0.0.1:8000/api` (configured in `.env.development` via
`VITE_API_BASE_URL`). Start the backend first — see `/server/README.md`.

```bash
npm run build      # production build -> dist/
npm run preview    # preview the production build locally
```

## Project structure

```
client/
├── src/
│   ├── api.js                  # fetch wrapper + all API calls (single source of truth)
│   ├── App.jsx                 # top-level state + data orchestration
│   ├── index.css                # design tokens + all styling
│   ├── main.jsx
│   └── components/
│       ├── Sidebar.jsx          # user list, loading/error/empty states
│       ├── ProfileCard.jsx      # selected user's profile
│       ├── PostFeed.jsx         # paginated post list
│       ├── PostItem.jsx         # single post, expand/collapse
│       ├── NewPostForm.jsx      # create-post form + inline validation
│       ├── Skeleton.jsx         # shimmering placeholder block
│       ├── EmptyState.jsx
│       └── ErrorState.jsx       # message + "Retry" button
├── .env.development             # VITE_API_BASE_URL for local dev
├── .env.production              # placeholder URL — update before deploying
└── index.html
```

## How data flows

`App.jsx` owns all server state (users, selected profile, posts, pagination)
and passes it down as props — there's no global store, since the app is
small enough that prop drilling one level stays readable. `api.js` is the
only place that knows about `fetch`, the base URL, or the API's JSON shape;
components never call `fetch` directly.

- Selecting a user in the sidebar sets `selectedUserId`, which triggers a
  `useEffect` that loads both the profile and the first page of posts.
- Submitting `NewPostForm` calls `api.createPost`, then prepends the
  returned post to local state — no full refetch, no page reload.
- "Load more posts" fetches the next page and appends to the existing list.

## Design decisions & trade-offs

- **Plain CSS over Tailwind**: for a project this size, a small set of CSS
  custom properties (`index.css`) gives the same consistency as a utility
  framework without adding a build dependency. Class names follow a
  light BEM-ish convention (`.post-card__title`) to keep selectors scoped.
- **No global state library**: Redux/Zustand would be overkill for state
  that's only ever read by a couple of sibling components. `useState` +
  `useCallback` in `App.jsx` keeps the data flow easy to trace.
- **Posts are added after server confirmation, not optimistically**: the
  server is the source of truth for the generated `id` and `created_at`,
  and the assessment specifically asks for inline validation errors from
  the API — true optimistic insertion would need a rollback path that adds
  complexity disproportionate to the benefit here.
- **Pagination via "Load more" rather than infinite scroll**: simpler to
  implement accessibly (a real, focusable button) and avoids extra
  IntersectionObserver wiring; the trade-off is one extra click per page.
- **Expand/collapse via `max-height` transition**: keeps the animation on
  the GPU-friendly `max-height`/`overflow` properties rather than
  `height: auto` (which doesn't transition), at the cost of needing a
  generous max-height estimate for the "expanded" state.
- **Accessibility**: every interactive element is a real `<button>` or
  `<input>`/`<textarea>` (no `<div onClick>`), labels are tied to inputs via
  `htmlFor`/`id`, form errors use `aria-invalid` + `aria-describedby`, the
  expand/collapse toggle uses `aria-expanded`/`aria-controls`, and focus
  rings are preserved (not stripped) for keyboard navigation. Text and
  border colors were checked against WCAG AA contrast (4.5:1) at normal
  text sizes.
- **Skeletons over spinners**: skeleton placeholders for the sidebar,
  profile card, and post feed approximate the final layout so there's no
  layout shift when real data arrives.

## Deploying to Vercel

1. Push this `client/` folder (as part of the repo) to GitHub.
2. In Vercel, "Add New Project" → import the repo → set:
   - **Root directory**: `client`
   - **Framework preset**: Vite (auto-detected)
   - **Build command**: `npm run build` (default)
   - **Output directory**: `dist` (default)
3. Set an environment variable in the Vercel project settings:
   - `VITE_API_BASE_URL` → your deployed Render backend URL, e.g.
     `https://your-app.onrender.com/api`
4. Redeploy. Also update the backend's `CORS_ALLOWED_ORIGINS` env var on
   Render to include your new Vercel domain (e.g.
   `https://your-project.vercel.app`), or requests will be blocked by CORS.
