-- This script seeds sample data for demo purposes
-- Note: Replace the user_id with actual authenticated user IDs in production

-- Insert a sample startup (you'll need to replace the user_id after authentication)
-- This is just for reference and should be customized per user
DO $$
DECLARE
  sample_startup_id UUID;
BEGIN
  -- Note: In production, this would be done through the app after user signs up
  -- This is just example structure
  
  -- Example metrics structure for reference
  -- INSERT INTO public.metrics (startup_id, metric_date, revenue, expenses, users_total, users_active)
  -- VALUES 
  --   (startup_id, CURRENT_DATE - INTERVAL '30 days', 150000, 80000, 1200, 450),
  --   (startup_id, CURRENT_DATE - INTERVAL '60 days', 120000, 75000, 1000, 400);
  
END $$;
