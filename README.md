# EthioTech Dashboard

[![ci](https://github.com/archigosee/EthiTech/actions/workflows/ci.yml/badge.svg)](https://github.com/archigosee/EthiTech/actions/workflows/ci.yml)

A KPI dashboard for early-stage startups in Ethiopia. Founders record their monthly numbers once
and get revenue and MRR, burn and runway, user growth and retention, funding history, expenses,
goals, alerts and a 0–100 health score, all in birr.

**Live demo:** [ethiotech-demo.vercel.app](https://ethiotech-demo.vercel.app) (sign in with
`demo@ethiotech.et` / `demo1234`, or use the button on the login page)

![Overview](docs/screenshots/dashboard.png)

| Growth | Finance |
| --- | --- |
| ![Growth page](docs/screenshots/growth.png) | ![Finance page](docs/screenshots/finance.png) |

## What's in it

- **Overview** with the six numbers investors ask about first (revenue, active users, CAC, LTV,
  burn, runway) and their month-over-month change.
- **Record data** forms for monthly metrics, expenses and funding rounds. They're server actions:
  each one checks the startup belongs to the signed-in user, writes, and revalidates the pages that
  show those numbers.
- **Finance**: funding rounds, expense breakdown, revenue growth over twelve months.
- **Growth**: active and new users, retention and churn derived from month-to-month totals,
  signups by channel and by city.
- **Alerts and goals**: burn and runway thresholds, targets with progress.
- **Health score** (`lib/utils/health-score.ts`): weighted points for margin, growth, engagement,
  runway and burn multiple, so a founder can see which part is dragging it down.

## How it's put together

- **Next.js App Router with server components.** Pages query the database on the server and hand
  plain data to small client components (charts, forms).
- **Supabase for auth and Postgres**, with row-level security so a founder only ever sees their own
  startup's rows. Schema, RLS policies and functions are in `scripts/01` to `05`.
- **Demo mode without a database.** When the Supabase variables are missing, `lib/supabase/*`
  returns an in-memory client that implements the small part of the Supabase API the app uses
  (`auth.getUser`, sign in/up/out, and `select`/`eq`/`order`/`insert`/`update`/`upsert` chains),
  backed by a seeded startup called "Addis Pay". The pages don't know the difference, which is how
  the public demo runs for free. Changes there last only while the server instance stays warm.
- **Route protection** lives in `proxy.ts` (Next 16's middleware).

## Run it

```bash
pnpm install
pnpm dev     # http://localhost:3000, demo mode
```

With a real Supabase project:

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Run `scripts/01-create-tables.sql` through `05-user-segments.sql` in the Supabase SQL editor.
3. Restart `pnpm dev`. Demo mode switches off by itself once both variables exist.

## Checks

```bash
npx tsc --noEmit
pnpm build
```

The build is configured to skip type errors, so CI runs `tsc` separately.

## Stack

Next.js 16, React 19, TypeScript, Tailwind 4, Radix UI, Recharts, Supabase (`@supabase/ssr`).
The first version of the UI came out of a v0 prototype; demo mode, the data model behind the
growth page, the record-data forms and the fixes since then are mine.

## Known limits

- The pricing section on the landing page is a mock-up; there's no billing.
- Demo writes live in one server instance's memory, so on Vercel two requests can land on
  different instances and disagree.
- The ecosystem page is a hand-written list of programs, investors and accelerators, not data
  anyone maintains yet.
