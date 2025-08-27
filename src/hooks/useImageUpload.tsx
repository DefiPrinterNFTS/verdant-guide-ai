import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export const useImageUpload = () => {
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Vous devez être connecté pour uploader une image",
      });
      return null;
    }

    try {
      setUploading(true);

      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      // Upload the file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('plant-photos')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      // Get the public URL
      const { data } = supabase.storage
        .from('plant-photos')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error: unknown) {
      console.error('Error uploading image:', error);
      toast({
        variant: "destructive",
        title: "Erreur d'upload",
        description: error instanceof Error ? error.message : "Impossible d'uploader l'image",
      });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const deleteImage = async (url: string): Promise<boolean> => {
    if (!user) return false;

    try {
      // Extract the path from the URL
      const urlParts = url.split('/');
      const filePath = urlParts.slice(-2).join('/'); // user_id/filename.ext

      const { error } = await supabase.storage
        .from('plant-photos')
        .remove([filePath]);

      if (error) {
        throw error;
      }

      return true;
    } catch (error: unknown) {
      console.error('Error deleting image:', error);
      toast({
        variant: "destructive", 
        title: "Erreur",
        description: "Impossible de supprimer l'image",
      });
      return false;
    }
  };

  return {
    uploadImage,
    deleteImage,
    uploading,
  };
};