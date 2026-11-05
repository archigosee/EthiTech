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
- `lib/demo/seed.ts`: demo user (demo@ethiotech.et / demo1234) + seeded "Addis Pay" startup, 12 months metrics, funding, expenses, goals, alerts, settings
- `lib/demo/mock-client.ts`: `isDemoMode()`, in-memory query-builder mock (server), demo cookie `ethiotech-demo-user`
- `lib/demo/browser-client.ts`: demo sign-in/sign-up/sign-out (sets the cookie)
- `proxy.ts`: Next 16 proxy (auth gate for protected routes)
- `lib/actions/*-actions.ts`: server actions (startups, metrics, expenses, funding, alerts, settings)
- `lib/utils/health-score.ts`: startup health score calc
- `app/{dashboard,analytics,finance,growth,operations,ecosystem,alerts,settings}/page.tsx`: pages (server components querying Supabase)
- `app/(marketing)/page.tsx`: landing; `app/login`, `app/signup`
- `components/forms/record-data.tsx`: tabbed forms calling addMetrics/addExpense/addFundingRound, then router.refresh()
- `components/charts/*`, `components/analytics/*`, `components/dashboard-layout.tsx`, `components/stat-card.tsx` (changeUnit prop, default "%")
- `scripts/01..05-*.sql`: Postgres schema, RLS, functions, (empty) seed, 05 user_segments

## 5. Architecture / data
- Tables: profiles, startups(user_id), metrics(startup_id, metric_date, revenue, expenses, profit, users_*, mrr, arr, burn_rate, runway_months), funding_rounds, expenses, goals, alerts, settings(startup_id unique), user_segments(startup_id, as_of, dimension channel|city, label, users).
- Pages call `createClient()` then `auth.getUser()` and query builder (`from/select/eq/order/limit/single/insert/update/upsert`).
- Supabase API subset used: auth getUser/signInWithPassword/signUp/signOut; query chains above. The mock implements only these.

## 6. Conventions
- Server actions return `{ data }` or `{ error }` and call `revalidatePath`.
- Currency ETB. Demo/mock data lives in `lib/demo/` only.
- Never commit `.env*`; `.env.example` holds placeholders.

## 7. MVP checklist
- [x] Review + CLAUDE.md
- [x] Demo mode: mock Supabase client + seeded startup, demo login (auto when Supabase env vars unset)
- [x] Build passes; all main pages render in demo mode (checked live with demo cookie)
- [x] Record-data forms (monthly metrics, expense, funding round) on dashboard + finance; tested live in browser
- [x] Finance page reads real data
- [x] growth/operations pages read real data (metrics, goals, alerts; channel/city split is an estimate on real user total)
- [x] DEMO MODE badge (app/layout.tsx), demo creds on login, README, .env.example
- [x] Deployed: https://ethiotech-demo.vercel.app (project ethiotech-demo; Git integration disconnected)
- [x] Portfolio updated (live link + new summary) — project DONE 2026-11-05
- [x] Growth page channel/city split from seeded `user_segments` (no more estimated shares)

## 8. Gotchas
- Client charts (revenue, user growth) fetch on mount; dashboard passes a `key` from latest metric updated_at so they remount after saves.
- Mock drops undefined fields on writes (like Supabase), so blank optional form fields keep existing values.
- `proxy.ts` exports `proxy` (Next 16); demo mode gates routes from the demo cookie.
- Landing is `app/(marketing)/page.tsx` at "/" (old app/page.tsx removed); proxy sends signed-in users from "/" to /dashboard.
- Demo writes live in server memory (globalThis): they reset on cold start and may not show across Vercel instances.
- Mock implements only eq filters; add methods to `DemoQuery` if pages start using gte/in/etc.
- `.env*` is gitignored with `!.env.example` exception.
- Growth channels/cities come from `user_segments` (seeded for the last 2 months, sums = users_total). New months recorded via the form have no segments until a segments form exists; the page then shows "No channel data".
- Live check via curl needs cookie `ethiotech-demo-user=<urlencoded JSON {id,email}>`.
- Mock smoke test: `npx -y tsx <script>.mts` importing `file:///C:/.../lib/demo/mock-client.ts`.

## 9. Last updated
- 2026-11-05: user_segments data model (SQL 05 + demo seed) replaces estimated growth shares; deployed.
