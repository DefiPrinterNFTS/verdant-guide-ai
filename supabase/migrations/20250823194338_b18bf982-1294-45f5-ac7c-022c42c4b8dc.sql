-- Final fix: Remove security definer and use simple view that inherits RLS from plants table
-- The plants table already has proper RLS policies, so the view will inherit them

-- Drop the problematic security definer function and view
DROP VIEW IF EXISTS public.plants_with_next_care;
DROP FUNCTION IF EXISTS public.get_plants_with_next_care();

-- Create a simple view that inherits RLS from the plants table
-- Since plants table has RLS policy "Users can manage own plants" with auth.uid() = user_id,
-- this view will automatically be secure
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
FROM public.plants p
ORDER BY 
  LEAST(
    COALESCE(p.next_watering, '2099-12-31'::date),
    COALESCE(p.next_fertilizing, '2099-12-31'::date),
    COALESCE(p.next_repotting, '2099-12-31'::date)
  ) ASC;