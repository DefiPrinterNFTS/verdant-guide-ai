-- Final security fix: Ensure proper RLS inheritance and remove any security definer functions

-- Check if there are any remaining security definer views and drop them
DO $$
DECLARE
    r record;
BEGIN
    FOR r IN 
        SELECT schemaname, viewname 
        FROM pg_views 
        WHERE schemaname = 'public' 
        AND definition LIKE '%SECURITY DEFINER%'
    LOOP
        EXECUTE 'DROP VIEW IF EXISTS ' || quote_ident(r.schemaname) || '.' || quote_ident(r.viewname);
    END LOOP;
END $$;

-- Ensure the plants_with_next_care view is properly created without security definer
DROP VIEW IF EXISTS public.plants_with_next_care CASCADE;

-- Create a secure view that properly inherits RLS from the plants table
CREATE VIEW public.plants_with_next_care 
WITH (security_invoker = true) AS
SELECT 
  p.id,
  p.user_id,
  p.name,
  p.species,
  p.common_name,
  p.photo_url,
  p.description,
  p.room,
  p.light_condition,
  p.health_status,
  p.notes,
  p.watering_frequency,
  p.fertilizing_frequency,
  p.repotting_frequency,
  p.next_watering,
  p.next_fertilizing,
  p.next_repotting,
  p.last_watering,
  p.last_fertilizing,
  p.last_repotting,
  p.created_at,
  p.updated_at,
  LEAST(
    COALESCE(p.next_watering, '2099-12-31'::date),
    COALESCE(p.next_fertilizing, '2099-12-31'::date),
    COALESCE(p.next_repotting, '2099-12-31'::date)
  ) as next_care_date,
  CASE 
    WHEN p.next_watering <= CURRENT_DATE THEN 'watering'
    WHEN p.next_fertilizing <= CURRENT_DATE THEN 'fertilizing'
    WHEN p.next_repotting <= CURRENT_DATE THEN 'repotting'
    ELSE NULL
  END as urgent_care_needed
FROM public.plants p;

-- Fix any remaining function search path issues for other functions
-- Update the trigger functions to have proper search path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_automatic_reminders()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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