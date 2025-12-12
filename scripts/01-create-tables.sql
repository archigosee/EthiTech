-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users profile table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  company_name TEXT,
  role TEXT DEFAULT 'user',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create startups table
CREATE TABLE IF NOT EXISTS public.startups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT,
  stage TEXT, -- seed, series_a, series_b, etc.
  founded_date DATE,
  location TEXT,
  description TEXT,
  website TEXT,
  employees_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create metrics table for KPIs
CREATE TABLE IF NOT EXISTS public.metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  revenue DECIMAL(15, 2) DEFAULT 0,
  expenses DECIMAL(15, 2) DEFAULT 0,
  profit DECIMAL(15, 2) DEFAULT 0,
  users_total INTEGER DEFAULT 0,
  users_active INTEGER DEFAULT 0,
  users_new INTEGER DEFAULT 0,
  mrr DECIMAL(15, 2) DEFAULT 0,
  arr DECIMAL(15, 2) DEFAULT 0,
  burn_rate DECIMAL(15, 2) DEFAULT 0,
  runway_months INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(startup_id, metric_date)
);

-- Create funding rounds table
CREATE TABLE IF NOT EXISTS public.funding_rounds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  round_type TEXT NOT NULL, -- seed, series_a, etc.
  amount DECIMAL(15, 2) NOT NULL,
  valuation DECIMAL(15, 2),
  investors TEXT[],
  round_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  category TEXT NOT NULL, -- engineering, marketing, operations, etc.
  amount DECIMAL(15, 2) NOT NULL,
  description TEXT,
  expense_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create goals table
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_value DECIMAL(15, 2),
  current_value DECIMAL(15, 2) DEFAULT 0,
  metric_type TEXT, -- revenue, users, etc.
  target_date DATE,
  status TEXT DEFAULT 'in_progress', -- in_progress, completed, failed
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create alerts table
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL, -- burn_rate, revenue_drop, etc.
  severity TEXT DEFAULT 'info', -- info, warning, critical
  message TEXT NOT NULL,
  metric_value DECIMAL(15, 2),
  threshold_value DECIMAL(15, 2),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create settings table
CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  currency TEXT DEFAULT 'ETB',
  fiscal_year_start INTEGER DEFAULT 1, -- month number
  alert_thresholds JSONB DEFAULT '{}',
  custom_kpis JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(startup_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_metrics_startup_date ON public.metrics(startup_id, metric_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_startup_date ON public.expenses(startup_id, expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_funding_startup ON public.funding_rounds(startup_id);
CREATE INDEX IF NOT EXISTS idx_alerts_startup ON public.alerts(startup_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_goals_startup ON public.goals(startup_id);
