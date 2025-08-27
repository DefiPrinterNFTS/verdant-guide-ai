-- Fix security issue: Create secure function for plant care data access
-- The plants_with_next_care view cannot have RLS directly, so we create a security definer function

-- Drop the existing view since it's unsafe
DROP VIEW IF EXISTS public.plants_with_next_care;

-- Create a security definer function that returns user's plant care data safely
CREATE OR REPLACE FUNCTION public.get_plants_with_next_care()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  name character varying,
  species character varying,
  common_name character varying,
  photo_url text,
  description text,
  room character varying,
  light_condition character varying,
  health_status character varying,
  notes text,
  watering_frequency integer,
  fertilizing_frequency integer,
  repotting_frequency integer,
  next_watering date,
  next_fertilizing date,
  next_repotting date,
  last_watering date,
  last_fertilizing date,
  last_repotting date,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  next_care_date date,
  urgent_care_needed text
)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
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
  WHERE p.user_id = auth.uid()  -- Security: Only return user's own plants
  ORDER BY next_care_date ASC;
$$;

-- Recreate the view using the secure function for backward compatibility
CREATE VIEW public.plants_with_next_care AS 
SELECT * FROM public.get_plants_with_next_care();

-- Grant usage to authenticated users only
GRANT SELECT ON public.plants_with_next_care TO authenticated;