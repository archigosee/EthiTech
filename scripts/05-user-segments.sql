-- User segments: monthly user counts per acquisition channel and per city.
-- One row per (startup, month, dimension, label). The growth page reads the latest
-- month and compares it to the previous one.
CREATE TABLE IF NOT EXISTS public.user_segments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  as_of DATE NOT NULL, -- month start, matches metrics.metric_date
  dimension TEXT NOT NULL CHECK (dimension IN ('channel', 'city')),
  label TEXT NOT NULL,
  users INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (startup_id, as_of, dimension, label)
);

CREATE INDEX IF NOT EXISTS idx_user_segments_startup ON public.user_segments(startup_id, as_of);

ALTER TABLE public.user_segments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage segments for own startups" ON public.user_segments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.startups
      WHERE startups.id = user_segments.startup_id
      AND startups.user_id = auth.uid()
    )
  );
