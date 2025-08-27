import { useState } from "react";
import { Camera, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlantIdentification } from "@/components/PlantIdentification";

interface PlantIdentificationCardProps {
  onIdentificationSuccess: (data: unknown) => void;
}

export function PlantIdentificationCard({ onIdentificationSuccess }: PlantIdentificationCardProps) {
  const [showIdentification, setShowIdentification] = useState(false);

  if (showIdentification) {
    return (
      <Card>
        <CardContent className="pt-6">
          <PlantIdentification
            onIdentificationSuccess={(data) => {
              setShowIdentification(false);
              onIdentificationSuccess(data);
            }}
            onCancel={() => setShowIdentification(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5 hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          Identifier avec l'IA
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Prenez une photo de votre plante et laissez l'IA pré-remplir automatiquement 
            le formulaire avec les informations détectées.
          </p>
          
          <div className="bg-primary/10 rounded-lg p-3">
            <p className="text-xs font-medium text-primary">✨ Avantages :</p>
            <ul className="text-xs text-muted-foreground space-y-1 mt-1">
              <li>• Identification automatique de l'espèce</li>
              <li>• Conseils d'entretien personnalisés</li>
              <li>• Gain de temps considérable</li>
            </ul>
          </div>

          <Button 
            onClick={() => setShowIdentification(true)}
            className="w-full"
          >
            <Camera className="w-4 h-4 mr-2" />
            📷 Identifier ma plante
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}