-- Fix security definer view issue and function search path warnings
-- Replace the insecure security definer view with a properly secured approach

-- Drop the problematic security definer view
DROP VIEW IF EXISTS public.plants_with_next_care;
DROP FUNCTION IF EXISTS public.get_plants_with_next_care();

-- Create a simple view that relies on RLS of the underlying plants table
CREATE VIEW public.plants_with_next_care AS 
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

-- Fix function search path issues for existing functions
-- Update get_user_daily_tasks function
CREATE OR REPLACE FUNCTION public.get_user_daily_tasks(p_user_id uuid)
 RETURNS TABLE(plant_id uuid, plant_name character varying, care_type character varying, days_overdue integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$;

-- Update update_next_care_date function
CREATE OR REPLACE FUNCTION public.update_next_care_date(p_plant_id uuid, p_care_type character varying)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$;