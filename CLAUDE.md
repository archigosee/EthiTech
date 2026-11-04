# CLAUDE.md: EthioTech Dashboard

## 1. What it is
- KPI dashboard for Ethiopian tech startups: revenue/MRR, users, burn & runway, funding rounds, expenses, health score, alerts, ecosystem view.
- Originally generated with v0; built on Supabase (Auth + Postgres).
- Demo MVP goal: works with NO Supabase keys (demo mode with a seeded startup and demo login), core pages render with data, adding metrics/expenses/funding works, deployed on Vercel.

## 2. Stack
- Next.js 16.0.10 (App Router, server components + server actions), React 19.2, TypeScript 5, Tailwind 4, shadcn/Radix UI, recharts.
- Supabase via `@supabase/ssr` 0.8 + `@supabase/supabase-js`. pnpm (v12; `pnpm-workspace.yaml` allows build scripts).

## 3. Commands (Windows, Git Bash)
- Install: `pnpm install`
- Dev: `pnpm dev` (http://localhost:3000)
- Type-check: `npx tsc --noEmit` (next.config has `ignoreBuildErrors: true`)
- Build: `pnpm build`
- Deploy: `vercel --prod --yes` (then `vercel git disconnect --yes` once after first link)

## 4. Key paths
- `lib/supabase/{server,client}.ts`: Supabase clients (return the demo mock when env vars are missing)
- `lib/demo/`: demo-mode mock client + seed data
- `proxy.ts`: Next 16 proxy (auth gate for protected routes)
- `lib/actions/*-actions.ts`: server actions (startups, metrics, expenses, funding, alerts, settings)
- `lib/utils/health-score.ts`: startup health score calc
- `app/{dashboard,analytics,finance,growth,operations,ecosystem,alerts,settings}/page.tsx`: pages (server components querying Supabase)
- `app/(marketing)/page.tsx`: landing; `app/login`, `app/signup`
- `components/charts/*`, `components/analytics/*`, `components/dashboard-layout.tsx`
- `scripts/01..04-*.sql`: Postgres schema, RLS, functions, (empty) seed

## 5. Architecture / data
- Tables: profiles, startups(user_id), metrics(startup_id, metric_date, revenue, expenses, profit, users_*, mrr, arr, burn_rate, runway_months), funding_rounds, expenses, goals, alerts, settings(startup_id unique).
- Pages call `createClient()` then `auth.getUser()` and query builder (`from/select/eq/order/limit/single/insert/update/upsert`).
- Supabase API subset used: auth getUser/signInWithPassword/signUp/signOut; query chains above. The mock implements only these.

## 6. Conventions
- Server actions return `{ data }` or `{ error }` and call `revalidatePath`.
- Currency ETB. Demo/mock data lives in `lib/demo/` only.
- Never commit `.env*`; `.env.example` holds placeholders.

## 7. MVP checklist
- [x] Review + CLAUDE.md
- [ ] Demo mode: mock Supabase client + seeded startup, demo login
- [ ] Build passes; all main pages render in demo mode
- [ ] Add metrics / expense / funding round works in demo mode
- [ ] DEMO label in UI; README rewritten; .env.example
- [ ] Deployed to Vercel, URL recorded
- [ ] Portfolio updated

## 8. Gotchas
- `proxy.ts` must export `proxy` (Next 16), not `middleware`.
- `app/page.tsx` redirects to "/(marketing)" which is a route group, not a URL; check landing routing.

## 9. Last updated
- 2026-11-04: first review; CLAUDE.md written.
