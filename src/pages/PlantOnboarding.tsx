import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Upload, PenTool, Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlantIdentification } from "@/components/PlantIdentification";
import AppLayout from "@/components/layout/AppLayout";
import plantHero from "@/assets/plant-hero.jpg";

type OnboardingStep = 'welcome' | 'identification' | 'manual';

const ROOMS = [
  "Salon",
  "Chambre", 
  "Cuisine",
  "Salle de bain",
  "Bureau",
  "Balcon",
  "Véranda",
  "Autre"
];

export default function PlantOnboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [selectedRoom, setSelectedRoom] = useState<string>("salon");

  const handleIdentificationSuccess = (plantData: unknown) => {
    // Navigate to add plant form with pre-filled data
    navigate('/plants/add', { 
      state: { 
        prefillData: {
          ...plantData,
          room: selectedRoom
        }
      }
    });
  };

  const handleManualAdd = () => {
    navigate('/plants/add');
  };

  if (currentStep === 'identification') {
    return (
      <AppLayout>
        <div className="container mx-auto max-w-2xl py-8 px-4">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep('welcome')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour aux options
            </Button>
            
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Identification de plante</h1>
              <p className="text-muted-foreground">
                Pièce sélectionnée : <span className="font-medium">{selectedRoom}</span>
              </p>
            </div>
          </div>

          <PlantIdentification
            onIdentificationSuccess={handleIdentificationSuccess}
            onCancel={() => setCurrentStep('welcome')}
            selectedRoom={selectedRoom}
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-success/10 via-primary/5 to-accent/10">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${plantHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative container mx-auto px-4 py-16">
          <div className="text-center">
            <div className="flex items-center gap-2 mb-4 justify-center">
              <Sparkles className="w-6 h-6 text-success" />
              <span className="text-success font-semibold">Bienvenue</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">
              Ajoutez Votre Première Plante
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Choisissez comment vous souhaitez ajouter votre plante • 
              L'IA peut identifier automatiquement votre compagne verte
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-2xl py-8 px-4">
        {/* Room Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Dans quelle pièce se trouve votre plante ?</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedRoom} onValueChange={setSelectedRoom}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionnez une pièce" />
              </SelectTrigger>
              <SelectContent>
                {ROOMS.map((room) => (
                  <SelectItem key={room} value={room.toLowerCase()}>
                    {room}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Method Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* AI Identification */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
            <CardContent className="pt-6">
              <div 
                className="text-center space-y-4 h-full flex flex-col"
                onClick={() => setCurrentStep('identification')}
              >
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Camera className="w-8 h-8 text-primary" />
                </div>
                
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Identifier avec l'IA</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Prenez une photo et laissez l'IA identifier votre plante automatiquement
                  </p>
                  
                  <div className="bg-success/10 rounded-lg p-3 mb-4">
                    <p className="text-xs text-success font-medium">✨ Recommandé</p>
                    <p className="text-xs text-muted-foreground">Rapide et précis</p>
                  </div>
                </div>
                
                <Button className="w-full">
                  📷 Identifier ma plante
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Manual Entry */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/50">
            <CardContent className="pt-6">
              <div 
                className="text-center space-y-4 h-full flex flex-col"
                onClick={handleManualAdd}
              >
                <div className="mx-auto w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center">
                  <PenTool className="w-8 h-8 text-secondary" />
                </div>
                
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Ajouter manuellement</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Remplissez vous-même les informations sur votre plante
                  </p>
                  
                  <div className="bg-muted rounded-lg p-3 mb-4">
                    <p className="text-xs font-medium">⚡ Plus de contrôle</p>
                    <p className="text-xs text-muted-foreground">Personnalisé</p>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full">
                  ✍️ Saisie manuelle
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Tips */}
          <Card className="border-dashed">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-accent" />
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg mb-2">Conseils</h3>
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p>💡 L'IA fonctionne mieux avec des photos claires</p>
                    <p>🌱 Vous pourrez toujours modifier les informations</p>
                    <p>📱 Optimisé pour smartphone</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Skip Option */}
        <div className="text-center mt-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="text-sm text-muted-foreground"
          >
            Passer cette étape pour l'instant
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}