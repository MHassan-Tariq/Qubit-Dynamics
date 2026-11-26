# Architecture — Qubit Dynamics

Qubit Dynamics is a fictional SaaS: a revenue-intelligence and workflow-automation platform. This repo is a technical assessment with two deliverables: a marketing landing page (`/`) and an admin dashboard (`/dashboard`).

## SDLC phases

1. **Planning & Architecture** — requirements → data models, folder layout, design tokens (this document).
2. **TDD Red → Green → Refactor** — tests for pure logic and UI behaviour are written first and watched failing; features are then implemented; duplicated logic is extracted.
3. **UI Polish & Responsiveness** — transitions, hover/focus states, keyboard and screen-reader behaviour, mobile → desktop checks.
4. **Build & Deployment Verification** — `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` all green, then push and deploy to Vercel.

## Stack

Next.js (App Router) · React 19 · TypeScript (strict, no `any`) · Tailwind CSS v4 · TanStack Query · React Hook Form + Yup · Vitest + Testing Library · lucide-react icons. The revenue chart is hand-written SVG (no chart library).

## Folder structure

```
app/
  api/             users, users/summary, users/[id], revenue, settings, auth route handlers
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
  api.ts         fetch client for /api routes
  queries.ts     TanStack Query hooks (reads + mutations)
  schemas.ts     Yup schemas (forms + API)
  pagination.ts  page window + range label
  motion.ts      animation stagger helper
  api-error.ts   ApiError with per-field errors
  server/        repo.ts (in-memory mock backend), http.ts, password.ts, session.ts, guard.ts
  users.ts       filterUsers, validateUserFields/validateUserInput, usersReducer
  metrics.ts     summary KPIs, range slicing, trends, formatters
  pricing.ts     price per billing period, savings
  profile.ts     profile validation
__tests__/       *.test.ts(x), one file per module/behaviour
hooks/           useDebouncedValue
```

## Data models (`lib/types.ts`)

| Model | Fields |
|---|---|
| `User` | `id`, `name`, `email`, `role` (Admin/Manager/Analyst/Viewer), `status` (Active/Invited/Suspended), `joinedAt`, `lastActive` |
| `RevenuePoint` | `month` (ISO `YYYY-MM`), `revenue`, `newCustomers`, `churned` |
| `PricingTier` | `id`, `name`, `tagline`, `monthly`, `annualMonthly`, `features[]`, `highlighted`, `cta` |
| `FaqItem` | `id`, `question`, `answer` |
| `Testimonial` | `id`, `quote`, `name`, `role`, `company` |

## Data layer (mock API, no database)

```
component → lib/queries.ts (TanStack Query) → lib/api.ts (fetch) → app/api/* route handlers → lib/server/repo.ts (in-memory)
```

- **No database.** `lib/server/repo.ts` keeps users, revenue, settings and accounts in memory (on `globalThis`, so dev hot-reload doesn't wipe it), seeded from `lib/data/`. It resets when the server restarts. Every function is async, so swapping in a real database later only means replacing this one module.
- **TanStack Query** owns server state: `useUsersPage` (with `keepPreviousData`), `useUserSummary`, `useRevenue`, `useSettings`, `useMe` and the mutations. After a create/update/delete the `["users"]` key is invalidated, so every page and filter combination refetches. Toasts (with Undo) come from the mutation callbacks.
- **Backend pagination:** `GET /api/users?page=&pageSize=&q=&role=&status=`. `parseUserQuery` sanitises the input (page ≥ 1, pageSize ≤ 50, enum filters, q ≤ 100 chars); `queryUsers` filters, then slices one page and clamps an out-of-range page. The response is `{ items, total, page, pageSize, totalPages }`.
- **Debounced search:** `useDebouncedValue(search, 300)`; typing updates the box instantly but only the paused value reaches the API. Changing any filter returns to page 1 without an extra request (the requested page is tied to the filter key).
- **Forms and validation:** React Hook Form with `yupResolver`. The Yup schemas in `lib/schemas.ts` are the single source of truth, and the API routes validate with the same schemas (`validateWith`). Server-only errors (duplicate email) are mapped back onto the field with `setError`.
- **Validation status codes:** 400 malformed payload, 422 invalid fields, 409 duplicate email, 404 unknown id, 401 no session.
- **Undo delete:** a delete is real; Undo calls `PUT /api/users/:id` to re-create the user with its original id and dates.
- **Tests** mock `lib/api.ts` with a stateful fake that reuses the real `queryUsers`, so UI tests exercise real search/pagination logic without a network.

## Authentication

- **Accounts** live in the in-memory store (the demo account is always recreated). Passwords are hashed with scrypt (random salt per password, `lib/server/password.ts`); plain passwords are never stored or returned.
- **Sessions** are a signed token (HMAC-SHA256, 7-day expiry) in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production) — see `lib/server/session.ts`. The secret is `AUTH_SECRET` (a built-in demo secret is used if it is not set, so set it for anything real).
- **Routes:** `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. Login returns the same generic 401 for a wrong password and an unknown email, and hashes even for unknown emails so timing doesn't reveal which exist.
- **Protection:** `proxy.ts` redirects logged-out visitors from `/dashboard/*` to `/login?next=…` and logged-in users away from `/login` and `/signup`. Every data API route *also* calls `requireSession`, so the proxy is a convenience, not the only defence. `next` is validated (`safeRedirectPath`) to block open redirects.
- **Demo account:** `mhassantariqit@gmail.com` / `Demo1234`.
- **Not included (would be next for production):** rate limiting, email verification, password reset.

## State management

- Dashboard data lives in a `DashboardProvider` (React context) mounted in `app/dashboard/layout.tsx`, so users added on `/dashboard/users` show up in the Overview KPIs.
- Users use a pure `usersReducer` (add / update / remove / restore) — fully unit-tested, UI-agnostic.
- Filters, modals, chart range and the billing toggle are local component state.
- Settings are validated by pure functions and validated with Yup (React Hook Form) and saved through the API with a visible success state.

## Responsive design system

- Tokens in `globals.css` via `@theme`: ink (near-black) and paper (warm off-white) neutrals, one accent (**qubit dark green**) and one highlight (**volt lime**), semantic status colours (success / warning / danger).
- Breakpoints: mobile-first; `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280.
- Landing: navbar collapses into a drawer below `md`; grids go 1 → 2 → 3 columns.
- Dashboard: sidebar is an off-canvas drawer below `lg`, a collapsible rail above it; the users table becomes stacked cards on small screens.
- Theming: light and dark. Tokens are CSS variables in `globals.css`; `[data-theme="dark"]` redefines them. Adaptive tokens (`fg`, `paper`, `surface`, `line`, `muted`, `qubit-*`, status colours) change per theme, while `ink` is a fixed dark colour for always-dark surfaces (footer, sidebar, product preview). The theme is chosen from `localStorage`, else the OS preference, and applied by an inline script before first paint (no flash). `ThemeToggle` is in the landing navbar and the dashboard top bar.
- Motion: CSS transitions and a reveal-on-scroll helper; `prefers-reduced-motion` is respected.
