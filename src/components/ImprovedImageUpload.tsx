import { useState, useRef } from "react";
import { Upload, X, Image, Loader2, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface ImprovedImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onRemove: () => void;
  disabled?: boolean;
  plantName?: string;
}

export function ImprovedImageUpload({ 
  value, 
  onChange, 
  onRemove, 
  disabled,
  plantName = "plante"
}: ImprovedImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        variant: "destructive",
        title: "Type de fichier invalide",
        description: "Veuillez sélectionner une image (JPG, PNG, WEBP).",
      });
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Fichier trop volumineux",
        description: "La taille maximale est de 10MB.",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Create a unique filename with user ID and timestamp
      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2, 8);
      const fileName = `${user.id}/${timestamp}-${randomId}.${fileExt}`;

      // Remove old image if exists
      if (value) {
        await handleRemoveOldImage(value);
      }

      // Upload the new file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('plant-photos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('plant-photos')
        .getPublicUrl(data.path);

      onChange(publicUrl);
      
      toast({
        title: "Photo uploadée avec succès ! 📸",
        description: `La photo de votre ${plantName} a été sauvegardée.`,
        duration: 4000,
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        variant: "destructive",
        title: "Erreur d'upload",
        description: "Impossible d'uploader la photo. Vérifiez votre connexion.",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveOldImage = async (imageUrl: string) => {
    try {
      // Extract the file path from the URL
      const url = new URL(imageUrl);
      const pathSegments = url.pathname.split('/');
      const filePath = pathSegments.slice(-2).join('/'); // user_id/filename

      await supabase.storage
        .from('plant-photos')
        .remove([filePath]);
    } catch (error) {
      console.error('Error removing old image:', error);
      // Don't throw error, just log it
    }
  };

  const handleRemove = async () => {
    if (value) {
      await handleRemoveOldImage(value);
    }
    onRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    toast({
      title: "Photo supprimée",
      description: "La photo a été supprimée avec succès.",
    });
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {value ? (
        <div className="relative group">
          <div className="aspect-square w-full max-w-sm rounded-2xl overflow-hidden border-2 border-border shadow-lg">
            <img
              src={value}
              alt={`Photo de ${plantName}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                // Fallback if image fails to load
                e.currentTarget.src = '/placeholder.svg';
              }}
            />
          </div>
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl flex items-center justify-center">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || isUploading}
                className="bg-white/90 hover:bg-white text-black"
              >
                <Camera className="w-4 h-4 mr-1" />
                Changer
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleRemove}
                disabled={disabled}
                className="bg-red-500/90 hover:bg-red-500"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          {/* Loading overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
              <div className="bg-white/90 rounded-lg p-4 flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-sm font-medium">Upload en cours...</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          className="aspect-square w-full max-w-sm rounded-2xl border-2 border-dashed border-muted-foreground/25 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 group"
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <div className="text-center">
                <p className="text-sm font-medium">Upload en cours...</p>
                <p className="text-xs text-muted-foreground">Veuillez patienter</p>
              </div>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Camera className="w-8 h-8 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold">Ajoutez une photo</p>
                <p className="text-sm text-muted-foreground">
                  Cliquez pour photographier votre {plantName}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG ou WEBP - Max 10MB
                </p>
              </div>
            </>
          )}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || isUploading}
        className="w-full max-w-sm gap-2 h-11"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Upload en cours...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4" />
            {value ? "Changer la photo" : "Ajouter une photo"}
          </>
        )}
      </Button>
      
      {value && (
        <p className="text-xs text-muted-foreground max-w-sm">
          💾 Photo sauvegardée automatiquement - elle restera disponible même après déconnexion
        </p>
      )}
    </div>
  );
}