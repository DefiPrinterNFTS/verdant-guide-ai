-- Create storage bucket for plant photos if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('plant-photos', 'plant-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist (to recreate them)
DROP POLICY IF EXISTS "Plant photos are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own plant photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own plant photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own plant photos" ON storage.objects;

-- Create policies for plant photo uploads
CREATE POLICY "Plant photos are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'plant-photos');

CREATE POLICY "Users can upload their own plant photos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'plant-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own plant photos" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'plant-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own plant photos" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'plant-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);