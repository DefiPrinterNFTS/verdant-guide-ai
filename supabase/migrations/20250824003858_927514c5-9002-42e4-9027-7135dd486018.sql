-- Enable RLS on the plantes table
ALTER TABLE public.plantes ENABLE ROW LEVEL SECURITY;

-- Create policy to allow everyone to read plant species information
-- This is a reference table with general plant information, so it should be publicly readable
CREATE POLICY "Everyone can view plant species information" 
ON public.plantes 
FOR SELECT 
USING (true);

-- Restrict write operations to prevent unauthorized modifications
-- Only authenticated users should be able to suggest new plant species
CREATE POLICY "Authenticated users can suggest new plant species" 
ON public.plantes 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Prevent updates and deletes to maintain data integrity
-- This ensures the reference data remains consistent
CREATE POLICY "No updates allowed on plant species" 
ON public.plantes 
FOR UPDATE 
USING (false);

CREATE POLICY "No deletes allowed on plant species" 
ON public.plantes 
FOR DELETE 
USING (false);