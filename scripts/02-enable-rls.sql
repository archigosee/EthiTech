-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funding_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Startups policies
CREATE POLICY "Users can view own startups" ON public.startups
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own startups" ON public.startups
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own startups" ON public.startups
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own startups" ON public.startups
  FOR DELETE USING (auth.uid() = user_id);

-- Metrics policies
CREATE POLICY "Users can view metrics for own startups" ON public.metrics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = metrics.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert metrics for own startups" ON public.metrics
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = metrics.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update metrics for own startups" ON public.metrics
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = metrics.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete metrics for own startups" ON public.metrics
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = metrics.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

-- Funding rounds policies
CREATE POLICY "Users can view funding for own startups" ON public.funding_rounds
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = funding_rounds.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage funding for own startups" ON public.funding_rounds
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = funding_rounds.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

-- Expenses policies
CREATE POLICY "Users can view expenses for own startups" ON public.expenses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = expenses.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage expenses for own startups" ON public.expenses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = expenses.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

-- Goals policies
CREATE POLICY "Users can manage goals for own startups" ON public.goals
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = goals.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

-- Alerts policies
CREATE POLICY "Users can view alerts for own startups" ON public.alerts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = alerts.startup_id 
      AND startups.user_id = auth.uid()
    )
  );

-- Settings policies
CREATE POLICY "Users can manage settings for own startups" ON public.settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.startups 
      WHERE startups.id = settings.startup_id 
      AND startups.user_id = auth.uid()
    )
  );
