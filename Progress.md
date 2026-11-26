# Progress — Qubit Dynamics

## Milestones

- [x] Requirements analysed, brand chosen (Qubit Dynamics)
- [x] `Architecture.md` written
- [x] Phase 2 — TDD core logic
- [x] Phase 2 — TDD UI behaviour
- [x] Landing page (`/`)
- [x] Dashboard (`/dashboard`, `/users`, `/settings`)
- [x] Phase 3 — polish & responsive pass (CSS-level; verify visually on device)
- [x] Phase 4 — lint / typecheck / test / build green
- [x] Mock API (in-memory) replaces the database; TanStack Query, React Hook Form + Yup, debounced search, backend pagination
- [x] Animations across landing and admin pages
- [ ] Pushed to GitHub, deployed to Vercel

## TDD status

| Area | Test file | Status |
|---|---|---|
| User filter + reducer CRUD + validation | `__tests__/users.test.ts` | refactored ✔ |
| Dashboard metrics & formatters | `__tests__/metrics.test.ts` | refactored ✔ |
| Pricing / billing logic | `__tests__/pricing.test.ts` | green ✔ |
| Profile validation | `__tests__/profile.test.ts` | green ✔ |
| Landing UI (navbar drawer, billing toggle, FAQ) | `__tests__/landing.test.tsx` | green ✔ |
| Users UI (search, filters, add/edit/delete/undo) | `__tests__/user-table.test.tsx` | green ✔ |
| Overview (KPIs, 6M/12M, chart tooltip) | `__tests__/dashboard-overview.test.tsx` | green ✔ |
| Settings (validation, save, switches) | `__tests__/settings.test.tsx` | green ✔ |
| Theme resolution + toggle | `__tests__/theme.test.tsx` | green ✔ |
| Auth validation, redirect safety | `__tests__/auth-validation.test.ts` | green ✔ |
| Password hashing + session tokens | `__tests__/auth-server.test.ts` | green ✔ |
| API routes (session guard, users, settings, revenue, auth) | `__tests__/api-routes.test.ts` | green ✔ |
| Login / signup forms | `__tests__/auth-forms.test.tsx` | green ✔ |
| Yup schemas | `__tests__/schemas.test.ts` | green ✔ |
| Debounce hook | `__tests__/debounce.test.ts` | green ✔ |
| Pagination (logic + component) | `__tests__/pagination.test.tsx` | green ✔ |

Result: **16 files, 124 tests passing.** `lint`, `typecheck` and `build` are clean.

Legend: pending → failing (red) → passing (green) → refactored.

## Deployment readiness

Code is deployment-ready: no database and no required environment variables (`AUTH_SECRET` is recommended). Remaining manual steps: push to GitHub, deploy, and add the live URL below.

- GitHub: _pending_
- Live URL: _pending_
