import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface IdentificationPayload {
  userId: string;
  location?: string;
  image: string; // Base64 with data:image/jpeg;base64, prefix
}

interface IdentificationResponse {
  success?: boolean;
  action?: "prefill_form" | "ask_manual_entry";
  data?: {
    plantName?: string;
    commonName?: string;
    scientificName?: string;
    room?: string;
    lightLevel?: string;
    wateringDays?: number;
    fertilizerDays?: number;
    repottingMonths?: number;
    description?: string;
    personalNotes?: string;
  };
  confidence?: number;
  plantName?: string;
  commonName?: string;
  scientificName?: string;
  message?: string;
  // Réponse directe du webhook
  plant_name?: string;
  common_name?: string;
  scientific_name?: string;
  light_level?: string;
  watering_days?: number;
  fertilizer_days?: number;
  repotting_months?: number;
  description?: string;
  care_notes?: string;
}

export const usePlantIdentification = () => {
  const [isIdentifying, setIsIdentifying] = useState(false);
  const { toast } = useToast();

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Compress and convert image
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions (max 800x800)
        const MAX_SIZE = 800;
        let { width, height } = img;
        
        if (width > height && width > MAX_SIZE) {
          height = (height * MAX_SIZE) / width;
          width = MAX_SIZE;
        } else if (height > MAX_SIZE) {
          width = (width * MAX_SIZE) / height;
          height = MAX_SIZE;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
          resolve(compressedBase64);
        } else {
          reject(new Error('Cannot get canvas context'));
        }
      };
      
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  };

  // Identify plant using webhook
  const identifyPlant = async (
    imageFile: File, 
    userId: string, 
    location?: string
  ): Promise<IdentificationResponse> => {
    setIsIdentifying(true);
    
    try {
      // Validate file
      if (!imageFile.type.startsWith('image/')) {
        throw new Error('Le fichier doit être une image');
      }
      
      if (imageFile.size > 10 * 1024 * 1024) { // 10MB limit
        throw new Error('L\'image est trop volumineuse (max 10MB)');
      }

      // Compress image
      const compressedBase64 = await compressImage(imageFile);
      
      console.log('Envoi au webhook Plant.id:', {
        userId,
        location,
        imageSize: Math.round(compressedBase64.length / 1024) + 'KB'
      });

      // Call identification webhook
      const response = await fetch('https://malzer.app.n8n.cloud/webhook/plant-id', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId,
          location: location || 'salon',
          image: compressedBase64
        })
      });

      if (!response.ok) {
        throw new Error(`Erreur du serveur: ${response.status}`);
      }

      const result: IdentificationResponse = await response.json();
      
      console.log('Réponse Plant.id:', result);

      // Adapter la réponse du webhook au format attendu
      if (result.plant_name || result.common_name || result.scientific_name) {
        // Succès - le webhook a trouvé des données
        const adaptedResult: IdentificationResponse = {
          success: true,
          action: "prefill_form" as const,
          data: {
            plantName: result.plant_name || result.common_name || "",
            commonName: result.common_name || "",
            scientificName: result.scientific_name || "",
            room: location || "salon",
            lightLevel: result.light_level || "moyenne",
            wateringDays: result.watering_days || 7,
            fertilizerDays: result.fertilizer_days || 30,
            repottingMonths: result.repotting_months || 12,
            description: result.description || "",
            personalNotes: result.care_notes || "",
          },
          confidence: 90, // Valeur par défaut car le webhook ne renvoie pas de confidence
          plantName: result.plant_name || result.common_name || "",
          message: result.message || "Plante identifiée avec succès"
        };

        toast({
          title: "✅ Plante identifiée !",
          description: `${result.plant_name || result.common_name} identifiée avec succès`,
        });

        return adaptedResult;
      } else {
        // Échec - pas de données trouvées
        const failedResult: IdentificationResponse = {
          success: false,
          action: "ask_manual_entry" as const,
          message: result.message || "Impossible d'identifier cette plante"
        };

        toast({
          variant: "destructive",
          title: "❌ Identification échouée",
          description: failedResult.message,
        });

        return failedResult;
      }
    } catch (error) {
      console.error('Erreur identification:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Erreur de connexion';
      
      toast({
        variant: "destructive",
        title: "Erreur d'identification",
        description: errorMessage,
      });
      
      return {
        success: false,
        message: errorMessage
      };
    } finally {
      setIsIdentifying(false);
    }
  };

  return {
    identifyPlant,
    isIdentifying,
    fileToBase64,
    compressImage
  };
};