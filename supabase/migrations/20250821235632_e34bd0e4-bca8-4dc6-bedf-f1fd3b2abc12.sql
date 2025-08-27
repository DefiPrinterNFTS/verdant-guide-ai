-- Fix critical security issues from linter

-- ===============================================
-- 1. FIX SECURITY DEFINER VIEWS
-- ===============================================

-- Drop existing views that were created with SECURITY DEFINER
DROP VIEW IF EXISTS plants_with_next_care;
DROP VIEW IF EXISTS user_dashboard;

-- Recreate views without SECURITY DEFINER (they will use SECURITY INVOKER by default)
CREATE VIEW plants_with_next_care WITH (security_invoker = true) AS
SELECT 
  p.*,
  CASE 
    WHEN p.next_watering <= CURRENT_DATE THEN 'watering'
    WHEN p.next_fertilizing <= CURRENT_DATE THEN 'fertilizing'
    WHEN p.next_repotting <= CURRENT_DATE THEN 'repotting'
    ELSE NULL
  END as urgent_care_needed,
  LEAST(
    COALESCE(p.next_watering, '2099-12-31'::date),
    COALESCE(p.next_fertilizing, '2099-12-31'::date),
    COALESCE(p.next_repotting, '2099-12-31'::date)
  ) as next_care_date
FROM public.plants p;

-- Create a simpler user stats view that doesn't expose auth.users
CREATE VIEW user_stats WITH (security_invoker = true) AS
SELECT 
  p.user_id,
  p.name,
  COUNT(pl.id) as total_plants,
  COUNT(CASE WHEN pl.health_status = 'healthy' THEN 1 END) as healthy_plants,
  COUNT(CASE WHEN pl.health_status = 'warning' THEN 1 END) as warning_plants,
  COUNT(CASE WHEN pl.health_status = 'sick' THEN 1 END) as sick_plants,
  COUNT(CASE WHEN pl.next_watering <= CURRENT_DATE THEN 1 END) as plants_need_watering,
  p.subscription_status,
  p.trial_end_date
FROM public.profiles p
LEFT JOIN public.plants pl ON p.user_id = pl.user_id
GROUP BY p.user_id, p.name, p.subscription_status, p.trial_end_date;

-- ===============================================
-- 2. FIX FUNCTION SEARCH PATHS
-- ===============================================

-- Recreate functions with proper search_path
CREATE OR REPLACE FUNCTION public.update_next_care_date(
  p_plant_id UUID,
  p_care_type VARCHAR
) 
RETURNS VOID 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  CASE p_care_type
    WHEN 'watering' THEN
      UPDATE public.plants 
      SET 
        last_watering = CURRENT_DATE,
        next_watering = CURRENT_DATE + INTERVAL '1 day' * watering_frequency,
        updated_at = NOW()
      WHERE id = p_plant_id AND user_id = auth.uid();
    
    WHEN 'fertilizing' THEN
      UPDATE public.plants 
      SET 
        last_fertilizing = CURRENT_DATE,
        next_fertilizing = CURRENT_DATE + INTERVAL '1 day' * fertilizing_frequency,
        updated_at = NOW()
      WHERE id = p_plant_id AND user_id = auth.uid();
    
    WHEN 'repotting' THEN
      UPDATE public.plants 
      SET 
        last_repotting = CURRENT_DATE,
        next_repotting = CURRENT_DATE + INTERVAL '1 month' * repotting_frequency,
        updated_at = NOW()
      WHERE id = p_plant_id AND user_id = auth.uid();
  END CASE;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_user_daily_tasks(p_user_id UUID)
RETURNS TABLE(
  plant_id UUID,
  plant_name VARCHAR,
  care_type VARCHAR,
  days_overdue INTEGER
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify user can only access their own data
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    CASE 
      WHEN p.next_watering <= CURRENT_DATE THEN 'watering'
      WHEN p.next_fertilizing <= CURRENT_DATE THEN 'fertilizing'
      WHEN p.next_repotting <= CURRENT_DATE THEN 'repotting'
    END::VARCHAR,
    CASE 
      WHEN p.next_watering <= CURRENT_DATE THEN CURRENT_DATE - p.next_watering
      WHEN p.next_fertilizing <= CURRENT_DATE THEN CURRENT_DATE - p.next_fertilizing
      WHEN p.next_repotting <= CURRENT_DATE THEN CURRENT_DATE - p.next_repotting
    END::INTEGER
  FROM public.plants p
  WHERE p.user_id = p_user_id
  AND (p.next_watering <= CURRENT_DATE 
       OR p.next_fertilizing <= CURRENT_DATE
       OR p.next_repotting <= CURRENT_DATE)
  ORDER BY 
    CASE 
      WHEN p.next_watering <= CURRENT_DATE THEN p.next_watering
      WHEN p.next_fertilizing <= CURRENT_DATE THEN p.next_fertilizing
      WHEN p.next_repotting <= CURRENT_DATE THEN p.next_repotting
    END ASC;
END;
$$;

-- Recreate the updated_at function with proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Recreate automatic reminders function with proper search_path  
CREATE OR REPLACE FUNCTION public.create_automatic_reminders()
RETURNS TRIGGER 
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Create watering reminder if date is set
  IF NEW.next_watering IS NOT NULL THEN
    INSERT INTO public.reminders (user_id, plant_id, reminder_type, scheduled_for)
    VALUES (NEW.user_id, NEW.id, 'watering', NEW.next_watering + TIME '09:00:00')
    ON CONFLICT DO NOTHING;
  END IF;
  
  -- Create fertilizing reminder if date is set
  IF NEW.next_fertilizing IS NOT NULL THEN
    INSERT INTO public.reminders (user_id, plant_id, reminder_type, scheduled_for)
    VALUES (NEW.user_id, NEW.id, 'fertilizing', NEW.next_fertilizing + TIME '09:00:00')
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- ===============================================
-- 3. CREATE PROFILE TRIGGER FOR NEW USERS
-- ===============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  RETURN NEW;
END;
$$;

-- Create trigger to automatically create profile for new users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();