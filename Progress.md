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
- [x] Neon Postgres wired in (schema, seed, API routes) and verified end to end
- [ ] Pushed to GitHub, deployed to Vercel (set `DATABASE_URL` in Vercel)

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

Result: **9 files, 53 tests passing.** `lint`, `typecheck` and `build` are clean.

Legend: pending → failing (red) → passing (green) → refactored.

## Deployment readiness

Code is deployment-ready. It needs `DATABASE_URL` set in Vercel. Remaining manual steps: push to GitHub, deploy, and add the live URL below.

- GitHub: _pending_
- Live URL: _pending_
