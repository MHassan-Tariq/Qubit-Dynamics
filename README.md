# Qubit Dynamics

A SaaS landing page and admin dashboard for **Qubit Dynamics**, a fictional revenue-intelligence platform. Built as a technical assessment with Next.js (App Router), TypeScript and Tailwind CSS, using a strict TDD workflow.

- **`/`** — landing page: navbar, hero, interactive product preview, features, how it works, pricing (monthly/annual toggle), testimonials, FAQ, footer.
- **`/login`, `/signup`** — real accounts (scrypt-hashed passwords, signed HttpOnly session cookie). The dashboard requires login. Demo account: `demo@qubitdynamics.io` / `Demo1234`.
- **`/dashboard`** — overview with KPI cards and an interactive revenue chart (6M / 12M, hover tooltips).
- **`/dashboard/users`** — user management: real-time search, role/status filters, add / edit / delete (with confirmation and undo).
- **`/dashboard/settings`** — editable profile and workspace/notification/security preferences with validation and save confirmation.

Data lives in **Neon Postgres** (users, revenue history, profile and preferences). The UI calls `lib/api.ts`, which calls Next.js route handlers in `app/api/*`, which query Postgres with `pg` over Neon's pooled connection. Changes persist across reloads and restarts.

## Run locally

```bash
npm install
npx neon@latest env pull   # writes DATABASE_URL etc. into .env.local (needs `neon login`)
npm run db:migrate         # creates tables and seeds demo data (idempotent)
npm run dev                # http://localhost:3000
```

Environment variables (in `.env.local`, never committed): `DATABASE_URL` (pooled, used by the app), `DATABASE_URL_UNPOOLED` (direct, used only by `db:migrate`) and `AUTH_SECRET` (signs session cookies; generate with `openssl rand -base64 48`).

## Quality checks

```bash
npm test           # Vitest + Testing Library (unit + UI behaviour)
npm run lint       # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

## Architecture

See [Architecture.md](./Architecture.md) for folder structure, data models, state management and the responsive design system. Current status is tracked in [Progress.md](./Progress.md).

In short: pure, tested logic lives in `lib/` (filtering, reducer, metrics, pricing, validation); presentational components live in `components/{ui,landing,dashboard}`; a single `DashboardProvider` holds dashboard state and talks to the mock API.

## SDLC + TDD workflow

1. **Plan** — requirements → models, structure and design tokens (`Architecture.md`).
2. **Red** — write tests first (`__tests__/`) for CRUD, search/filters, KPI maths, billing toggle, FAQ, navigation and forms; run them and watch them fail.
3. **Green** — implement the smallest code that passes.
4. **Refactor** — extract shared logic (`filterUsers`, `usersReducer`, `summarize`) and primitives (`Modal`, `Field`, `Button`).
5. **Polish & verify** — responsiveness, accessibility, then lint + typecheck + test + build must all be green.

## Push to GitHub

```bash
git add .
git commit -m "feat: Qubit Dynamics landing page and admin dashboard"
git remote add origin https://github.com/<you>/<repo>.git   # skip if already set
git push -u origin main
```

## Deploy to Vercel

Add `DATABASE_URL` (the pooled Neon connection string) and `AUTH_SECRET` to the Vercel project's environment variables, then deploy. Run `npm run db:migrate` once against the database first.

1. Import the GitHub repository at <https://vercel.com/new>.
2. The app lives at the repository root, so leave **Root Directory** as the default.
3. Framework preset: **Next.js** (auto-detected). Build command `npm run build`. Set `DATABASE_URL` and `AUTH_SECRET` as above.
4. Click **Deploy**; every push to `main` redeploys automatically.

Or from the CLI: `npx vercel --prod`.

> A `.vercel/` folder from the previous project may still link this directory to the old Vercel project. Delete it (or run `npx vercel link`) before deploying if you want a fresh project.
