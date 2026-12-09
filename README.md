# CineBook Frontend

React + Vite frontend for CineBook movie ticket booking with interactive 3D cinema hall seat selection.

## Setup & Run

```bash
npm install
npm run dev
```

By default, API requests target `http://localhost:5001/api`. To point to a deployed backend, set `VITE_API_URL` in `.env` or your hosting environment variables:

```env
VITE_API_URL=https://your-backend-url/api
```

## Build & Deployment

```bash
npm run build
```

Includes `vercel.json` to rewrite all client-side React Router routes (such as `/booking/:movieId`, `/login`, and `/my-bookings`) to `/index.html` on Vercel.
