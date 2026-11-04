# EthioTech Dashboard

A KPI dashboard for Ethiopian tech startups: revenue and MRR, users, burn rate and runway, funding rounds, expenses, a startup health score, alerts and an ecosystem view.

> **Demo mode.** With no Supabase keys configured, the app runs on a seeded demo startup ("Addis Pay", fake numbers) held in server memory. Changes you make last only while the server instance stays warm.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 and sign in with **demo@ethiotech.et** / **demo1234** (the login page has a "Fill demo credentials" button). Signing up creates a fresh demo user with no startup, so you can try onboarding.

## Use a real Supabase project

1. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Run `scripts/01-create-tables.sql` to `04-seed-data.sql` in the Supabase SQL editor.
3. Restart `pnpm dev`. Demo mode turns off automatically when both variables are set.

## Build

```bash
npx tsc --noEmit
pnpm build
```

## Stack

Next.js 16 (App Router, server actions), React 19, TypeScript, Tailwind 4, Radix UI, Recharts, Supabase (Auth + Postgres).
