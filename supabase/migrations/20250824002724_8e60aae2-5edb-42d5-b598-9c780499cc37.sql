-- Create storage bucket for plant photos
INSERT INTO storage.buckets (id, name, public) VALUES ('plant-photos', 'plant-photos', true);

-- Create storage policies for plant photos
CREATE POLICY "Plant photos are viewable by everyone" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'plant-photos');

CREATE POLICY "Users can upload their own plant photos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'plant-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own plant photos" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'plant-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own plant photos" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'plant-photos' AND auth.uid()::text = (storage.foldername(name))[1]);