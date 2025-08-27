-- Create storage bucket for plant photos if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('plant-photos', 'plant-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create policies for plant photo uploads
CREATE POLICY IF NOT EXISTS "Plant photos are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'plant-photos');

CREATE POLICY IF NOT EXISTS "Users can upload their own plant photos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'plant-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY IF NOT EXISTS "Users can update their own plant photos" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'plant-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY IF NOT EXISTS "Users can delete their own plant photos" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'plant-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);