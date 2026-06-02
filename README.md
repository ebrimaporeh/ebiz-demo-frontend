# ebiz-demo-frontend

React + Vite frontend for the GAMBIH Internal Data Platform demo.

## Stack
- React 19 + Vite 6
- TanStack Query v5 (server state) + TanStack Router v1
- Framer Motion (animations)
- Tailwind CSS v4
- Axios (HTTP client → Django API)

## Quickstart

```bash
npm install
cp .env.example .env
npm run dev
```

Vite proxies `/api/*` → `http://127.0.0.1:8000` — start the Django backend first.

## Project layout

```
frontend/
├── src/
│   ├── api/         ← axios instances + query hooks
│   ├── auth/        ← auth context, login, protected routes
│   ├── components/  ← shared UI components
│   ├── pages/       ← route-level page components
│   ├── router/      ← TanStack Router setup
│   └── main.jsx     ← app entry point
├── vite.config.js
└── package.json
```

## API base

Requests go to `/api/v1/` (proxied in dev, direct in production via `VITE_API_BASE_URL`).
