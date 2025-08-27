import { useState, useRef } from "react";
import { Camera, Upload, X, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlantIdentification } from "@/hooks/usePlantIdentification";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface PlantIdentificationProps {
  onIdentificationSuccess: (data: unknown) => void;
  onCancel?: () => void;
  selectedRoom?: string;
}

export function PlantIdentification({ 
  onIdentificationSuccess, 
  onCancel,
  selectedRoom = "salon"
}: PlantIdentificationProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [useCamera, setUseCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const { identifyPlant, isIdentifying } = usePlantIdentification();
  const { user } = useAuth();

  // Handle file selection - Upload + Analyse automatique
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && user) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      
      // Upload + Analyse automatique
      await handleAutoAnalysis(file);
    }
  };

  // Handle camera capture - Upload + Analyse automatique
  const handleCameraCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && user) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setUseCamera(false);
      
      // Upload + Analyse automatique
      await handleAutoAnalysis(file);
    }
  };

  // Upload vers Supabase + Analyse automatique
  const handleAutoAnalysis = async (file: File) => {
    if (!user) return;
    
    try {
      // 1. Upload immédiat vers Supabase Storage
      const fileName = `${user.id}/${Date.now()}-plant.jpg`;
      const { data, error } = await supabase.storage
        .from('plant-photos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) throw error;
      
      // 2. Récupérer URL publique permanente
      const { data: { publicUrl } } = supabase.storage
        .from('plant-photos')
        .getPublicUrl(fileName);
      
      // 3. Analyse automatique
      const result = await identifyPlant(file, user.id, selectedRoom);
      
      // 4. Passer les données avec URL permanente
      if (result.success) {
        onIdentificationSuccess({
          ...result,
          photo_url: publicUrl, // URL permanente Supabase
          identification_method: 'ai'
        });
      } else {
        onIdentificationSuccess({
          ...result,
          photo_url: publicUrl, // URL permanente même si analyse échoue
          identification_method: 'ai'
        });
      }
    } catch (error) {
      console.error('Erreur upload/analyse:', error);
      // En cas d'erreur, on peut toujours passer l'image locale
      onIdentificationSuccess({
        success: false,
        photo_url: previewUrl,
        message: 'Erreur lors de l\'upload'
      });
    }
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedImage(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            Identifier votre plante avec l'IA
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Prenez une photo claire de votre plante ou sélectionnez une image depuis votre galerie. 
              L'upload et l'analyse se feront automatiquement !
            </p>
            
            {/* Tips */}
            <div className="bg-primary/5 rounded-lg p-4">
              <p className="font-medium text-sm mb-2">💡 Conseils pour une meilleure identification :</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Cadrez bien la plante entière ou les feuilles</li>
                <li>• Utilisez un éclairage naturel si possible</li>
                <li>• Évitez les photos floues ou trop sombres</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Image Selection ou Loading */}
      {!isIdentifying ? (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Camera Option */}
              <div>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCameraCapture}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => cameraInputRef.current?.click()}
                  className="w-full h-32 flex-col gap-3 border-2 border-dashed hover:border-primary/50"
                >
                  <Camera className="w-8 h-8 text-primary" />
                  <span>📷 Prendre une photo</span>
                  <span className="text-xs text-muted-foreground">Upload + Analyse automatique</span>
                </Button>
              </div>

              {/* File Upload Option */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 flex-col gap-3 border-2 border-dashed hover:border-primary/50"
                >
                  <Upload className="w-8 h-8 text-primary" />
                  <span>📁 Sélectionner une photo</span>
                  <span className="text-xs text-muted-foreground">Upload + Analyse automatique</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Loading State - Upload + Analyse */
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              {selectedImage && (
                <div className="aspect-square max-w-xs mx-auto rounded-lg overflow-hidden border border-border mb-4">
                  <img
                    src={previewUrl}
                    alt="Aperçu de la plante"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex justify-center">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
              </div>
              <div>
                <p className="font-medium">🔍 Upload et analyse en cours...</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Sauvegarde de l'image + identification IA (quelques secondes)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cancel Button */}
      {onCancel && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isIdentifying}
          >
            Retour aux options
          </Button>
        </div>
      )}
    </div>
  );
}