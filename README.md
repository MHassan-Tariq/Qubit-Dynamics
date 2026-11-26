# Qubit Dynamics

A SaaS **landing page** and **admin dashboard** for *Qubit Dynamics*, a fictional revenue-intelligence platform.
Built with **Next.js (App Router)**, **TypeScript** and **Tailwind CSS**. No database or external services are needed: the backend is a mock API that runs inside the app.

## What's inside

| Page | What it has |
|---|---|
| `/` | Landing page: navbar, hero, product preview, features, how it works, pricing (monthly / annual), testimonials, FAQ, footer |
| `/login`, `/signup` | Account pages with validation. Dashboard needs login |
| `/dashboard` | Overview: KPI cards (animated), revenue chart (6M / 12M, hover tooltips) |
| `/dashboard/users` | User management: debounced search, role/status filters, **server-side pagination**, add / edit / delete (with undo) |
| `/dashboard/settings` | Profile and workspace preferences (validated forms) |

Light and dark themes (light by default), animations throughout, fully responsive.

## How to install and run

**You need:** [Node.js](https://nodejs.org) 20.19 or newer (22 recommended) and npm.

```bash
# 1. get the code
git clone https://github.com/MHassan-Tariq/Qubit-Dynamics.git
cd Qubit-Dynamics

# 2. install packages
npm install

# 3. start the app
npm run dev
```

Open **http://localhost:3000**. That's it.

**Log in with the demo account:** `mhassantariqit@gmail.com` / `Demo1234` (or create your own on `/signup`).

### Other commands

```bash
npm test            # run all tests (Vitest + Testing Library)
npm run lint        # ESLint
npm run typecheck   # TypeScript check
npm run build       # production build
npm start           # run the production build (after npm run build)
```

### Optional environment variable

Create `.env.local` if you want your own secret for the login cookie (the app works without it):

```
AUTH_SECRET=put-a-long-random-string-here
```

Generate one with `openssl rand -base64 48`.

## Tech stack

- **Next.js 16** (App Router), **React 19**, **TypeScript** (strict, no `any`)
- **Tailwind CSS v4**
- **TanStack Query**: all API calls, caching, and refetching after changes
- **React Hook Form** + **Yup**: forms and validation (the same Yup schemas also validate on the server)
- **Vitest** + **Testing Library**: unit, component and API-route tests

## The mock API (backend)

The backend lives in `app/api/*` (Next.js route handlers) with data in memory (`lib/server/repo.ts`), seeded from `lib/data/`.

| Endpoint | Purpose |
|---|---|
| `GET /api/users?page=&pageSize=&q=&role=&status=` | **Paginated** users with search and filters (done on the server) |
| `GET /api/users/summary` | Counts and latest signups for the overview |
| `POST /api/users`, `PATCH /api/users/:id`, `DELETE /api/users/:id`, `PUT /api/users/:id` (restore) | Add, edit, delete, undo |
| `GET /api/revenue` | Monthly revenue |
| `GET/PUT /api/settings` | Profile and preferences |
| `POST /api/auth/signup`, `/login`, `/logout`, `GET /api/auth/me` | Accounts and sessions |

> **Note:** data is kept in server memory, so it resets when the server restarts. On Vercel it can also reset when a serverless instance restarts. That is normal for a mock API. The demo account is always recreated.

Passwords are hashed (scrypt) and sessions use a signed, `HttpOnly` cookie. Every data endpoint also checks the session, not just the page redirect.

## Project structure

```
app/                 pages and API routes (api/, dashboard/, login/, signup/)
components/
  ui/                shared pieces (Button, Card, Modal, Field, Select, Pagination, ...)
  landing/           landing page sections
  dashboard/         dashboard screens and widgets
  auth/              login and signup forms
lib/                 pure logic: schemas (Yup), users (filter + pagination), metrics, queries (TanStack hooks)
  server/            mock backend: in-memory repo, password hashing, sessions
  data/              seed data
hooks/               useDebouncedValue
__tests__/           tests
proxy.ts             redirects logged-out visitors to /login
```

More detail in [Architecture.md](./Architecture.md); progress in [Progress.md](./Progress.md).

## Development approach (SDLC + TDD)

Plan → write failing tests → make them pass → refactor → polish → verify (`lint`, `typecheck`, `test`, `build` all green). Tests cover validation, pagination, debounce, API routes (including auth), forms, the users table and the dashboard.

## Deploy to Vercel

1. Push this repo to GitHub.
2. On <https://vercel.com/new>, import the repository. Framework: **Next.js** (auto-detected); leave the settings as they are.
3. *(Recommended)* add the environment variable `AUTH_SECRET` (any long random string).
4. Click **Deploy**. Every push to `main` redeploys automatically.

Or with the CLI: `npx vercel --prod`.
