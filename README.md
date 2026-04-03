# Task Management System

A full-stack task management app where users can register, log in, and manage their personal tasks with full CRUD, filtering, search, and pagination. Built with TypeScript end-to-end.

## Tech Stack

**Backend** — Express 5, Prisma ORM (SQLite via better-sqlite3), JWT auth with access/refresh token rotation, Zod validation, bcrypt password hashing.

**Frontend** — Next.js 16 (App Router), React 19, Tailwind CSS v4, Axios with automatic token refresh interceptors, react-hot-toast for notifications.

## Architecture

The backend follows a layered architecture: routes → controllers → services → Prisma. Controllers are thin (validation + delegation), services contain the business logic, and a `catchAsync` wrapper keeps error handling DRY across all route handlers.

Auth uses a dual-token strategy — short-lived access tokens (15min) and long-lived refresh tokens (7 days) stored in the database. On refresh, the old token is deleted and a new pair is issued (token rotation). Passwords are hashed with bcrypt.

The frontend is a Next.js app with three pages (login, register, dashboard). Auth state lives in a React context that attempts a token refresh on mount to restore sessions. The Axios instance has a response interceptor that handles 401s by refreshing the token and replaying failed requests (with a queue to avoid concurrent refresh races).

```
backend/src/
├── controllers/    # request handling (thin, delegates to services)
├── services/       # business logic (auth, tasks)
├── middleware/      # auth guard, error handler
├── routes/         # express route definitions
├── validators/     # zod schemas for request validation
└── utils/          # jwt helpers, prisma client, error classes, catchAsync

frontend/src/
├── app/            # Next.js pages (login, register, dashboard)
├── components/     # UI components (TaskCard, TaskForm, Pagination, etc.)
├── context/        # AuthContext provider
└── lib/            # API client, auth helpers, task API functions
```

## Getting Started

Requires Node 18+.

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

Runs on http://localhost:3001. The `.env` file has sensible defaults — just swap out the JWT secrets before deploying anywhere real.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:3000.

## API Overview

All task endpoints require a `Bearer` token in the `Authorization` header.

- `POST /auth/register` — create account, returns tokens
- `POST /auth/login` — authenticate, returns tokens
- `POST /auth/refresh` — rotate refresh token, get new pair
- `POST /auth/logout` — invalidate refresh token
- `GET /tasks` — list tasks (supports `?page=`, `?limit=`, `?status=`, `?search=`)
- `POST /tasks` — create task
- `GET /tasks/:id` — get single task
- `PATCH /tasks/:id` — update task
- `DELETE /tasks/:id` — delete task
- `PATCH /tasks/:id/toggle` — flip between pending/completed
