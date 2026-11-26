# Architecture — Qubit Dynamics

Qubit Dynamics is a fictional SaaS: a revenue-intelligence and workflow-automation platform. This repo is a technical assessment with two deliverables: a marketing landing page (`/`) and an admin dashboard (`/dashboard`).

## SDLC phases

1. **Planning & Architecture** — requirements → data models, folder layout, design tokens (this document).
2. **TDD Red → Green → Refactor** — tests for pure logic and UI behaviour are written first and watched failing; features are then implemented; duplicated logic is extracted.
3. **UI Polish & Responsiveness** — transitions, hover/focus states, keyboard and screen-reader behaviour, mobile → desktop checks.
4. **Build & Deployment Verification** — `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` all green, then push and deploy to Vercel.

## Stack

Next.js (App Router) · React 19 · TypeScript (strict, no `any`) · Tailwind CSS v4 · Vitest + Testing Library · lucide-react icons. The revenue chart is hand-written SVG (no chart library).

## Folder structure

```
app/
  api/             users, users/[id], revenue, settings route handlers
  layout.tsx, globals.css          design tokens (Tailwind @theme), root layout
  page.tsx                         landing page composition
  dashboard/
    layout.tsx                     shell: sidebar + topbar, wraps DashboardProvider
    page.tsx                       Overview (KPIs + chart + recent activity)
    users/page.tsx                 user management
    settings/page.tsx              profile & settings
  login/, signup/                  auth pages
proxy.ts                           route protection
components/
  ui/            Logo, Button, Card, Badge, Modal, Field, PasswordField, ThemeToggle, Reveal — shared primitives
  auth/          AuthShell, LoginForm, SignupForm
  landing/       Navbar, Hero, ProductPreview, Features, HowItWorks, Pricing,
                 Testimonials, Faq, Footer
  dashboard/     Sidebar, Topbar, StatCard, RevenueChart, UserTable, UserFormModal,
                 ConfirmDialog, ProfileForm, SettingsForm
lib/
  types.ts       data models
  data/          mock data (users, revenue, pricing, faq, testimonials)
  api.ts         client for /api routes (fetch)
  api-error.ts   ApiError with per-field errors
  server/        db.ts (pg pool), repo.ts (SQL), http.ts (parsing/responses)
  users.ts       filterUsers, validateUserFields/validateUserInput, usersReducer
  metrics.ts     summary KPIs, range slicing, trends, formatters
  pricing.ts     price per billing period, savings
  profile.ts     profile validation
__tests__/       *.test.ts(x), one file per module/behaviour
db/ scripts/     schema.sql, migrate.ts
```

## Data models (`lib/types.ts`)

| Model | Fields |
|---|---|
| `User` | `id`, `name`, `email`, `role` (Admin/Manager/Analyst/Viewer), `status` (Active/Invited/Suspended), `joinedAt`, `lastActive` |
| `RevenuePoint` | `month` (ISO `YYYY-MM`), `revenue`, `newCustomers`, `churned` |
| `PricingTier` | `id`, `name`, `tagline`, `monthly`, `annualMonthly`, `features[]`, `highlighted`, `cta` |
| `FaqItem` | `id`, `question`, `answer` |
| `Testimonial` | `id`, `quote`, `name`, `role`, `company` |

## Data layer (Neon Postgres)

```
component → lib/api.ts (fetch) → app/api/* route handlers → lib/server/repo.ts (SQL) → Neon Postgres
```

- **Tables** (`db/schema.sql`): `app_users`, `revenue_points`, `workspace_settings` (single row holding profile + preferences as JSON).
- **Driver:** `pg` with a single pooled connection per instance (`lib/server/db.ts`), using Neon's pooled `DATABASE_URL` and `attachDatabasePool` from `@vercel/functions` (recommended for Next.js on Vercel).
- **Migrations:** `npm run db:migrate` (`scripts/migrate.ts`) runs over the direct `DATABASE_URL_UNPOOLED`, applies the schema and seeds demo data only when tables are empty.
- **Validation:** the same pure functions (`validateUserFields`, `validateProfile`) run in the UI and in the route handlers; the API returns 422 for invalid input, 409 for duplicate emails, 404 for unknown ids.
- **Undo delete:** a delete is real; Undo calls `PUT /api/users/:id` to re-create the user with its original id and dates.
- **Tests** mock `lib/api.ts` (`__tests__/helpers/fake-api.ts`), so UI tests need no network or database.
- Infra config lives in `neon.ts` (Neon project `super-hat-13019360`, branch `production`, service: Postgres).

## Authentication

- **Accounts** live in Postgres (`accounts` table). Passwords are hashed with scrypt (random salt per password, `lib/server/password.ts`); plain passwords are never stored or returned.
- **Sessions** are a signed token (HMAC-SHA256, 7-day expiry) in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production) — see `lib/server/session.ts`. The secret is `AUTH_SECRET` (falls back to `DATABASE_URL`).
- **Routes:** `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. Login returns the same generic 401 for a wrong password and an unknown email, and hashes even for unknown emails so timing doesn't reveal which exist.
- **Protection:** `proxy.ts` redirects logged-out visitors from `/dashboard/*` to `/login?next=…` and logged-in users away from `/login` and `/signup`. Every data API route *also* calls `requireSession`, so the proxy is a convenience, not the only defence. `next` is validated (`safeRedirectPath`) to block open redirects.
- **Demo account:** `demo@qubitdynamics.io` / `Demo1234`, seeded by `npm run db:migrate`.
- **Not included (would be next for production):** rate limiting, email verification, password reset.

## State management

- Dashboard data lives in a `DashboardProvider` (React context) mounted in `app/dashboard/layout.tsx`, so users added on `/dashboard/users` show up in the Overview KPIs.
- Users use a pure `usersReducer` (add / update / remove / restore) — fully unit-tested, UI-agnostic.
- Filters, modals, chart range and the billing toggle are local component state.
- Settings are validated by pure functions and saved to Postgres through the API with a visible success state.

## Responsive design system

- Tokens in `globals.css` via `@theme`: ink (near-black) and paper (warm off-white) neutrals, one accent (**qubit dark green**) and one highlight (**volt lime**), semantic status colours (success / warning / danger).
- Breakpoints: mobile-first; `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280.
- Landing: navbar collapses into a drawer below `md`; grids go 1 → 2 → 3 columns.
- Dashboard: sidebar is an off-canvas drawer below `lg`, a collapsible rail above it; the users table becomes stacked cards on small screens.
- Theming: light and dark. Tokens are CSS variables in `globals.css`; `[data-theme="dark"]` redefines them. Adaptive tokens (`fg`, `paper`, `surface`, `line`, `muted`, `qubit-*`, status colours) change per theme, while `ink` is a fixed dark colour for always-dark surfaces (footer, sidebar, product preview). The theme is chosen from `localStorage`, else the OS preference, and applied by an inline script before first paint (no flash). `ThemeToggle` is in the landing navbar and the dashboard top bar.
- Motion: CSS transitions and a reveal-on-scroll helper; `prefers-reduced-motion` is respected.
