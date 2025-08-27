-- Fix security issue: Add RLS policies to plants_with_next_care view
-- This view was exposing plant care data without proper access control

-- Enable Row Level Security on the plants_with_next_care view
ALTER TABLE public.plants_with_next_care ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to view only their own plant care data
CREATE POLICY "Users can view their own plant care data" 
ON public.plants_with_next_care 
FOR SELECT 
USING (auth.uid() = user_id);

-- Note: INSERT, UPDATE, DELETE policies are not needed for this view 
-- as it's a read-only view based on the plants table