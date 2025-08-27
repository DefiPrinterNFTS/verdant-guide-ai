import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Camera, Leaf, Sparkles, Bot, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { usePlants } from "@/hooks/usePlants";
import { ImprovedImageUpload } from "@/components/ImprovedImageUpload";
import { PlantIdentification } from "@/components/PlantIdentification";
import { PlantSuggestionCard } from "@/components/PlantSuggestionCard";
import AppLayout from "@/components/layout/AppLayout";
import addPlantHero from "@/assets/add-plant-hero.jpg";
import { supabase } from "@/integrations/supabase/client";

const plantSchema = z.object({
  name: z.string().min(1, "Le nom est obligatoire"),
  common_name: z.string().optional(),
  species: z.string().optional(),
  room: z.string().optional(),
  light_condition: z.enum(["low", "medium", "bright", "direct"]).default("medium"),
  watering_frequency: z.number().min(1).max(30).default(7),
  fertilizing_frequency: z.number().min(7).max(365).default(30),
  repotting_frequency: z.number().min(6).max(60).default(12),
  photo_url: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
});

type PlantFormData = z.infer<typeof plantSchema>;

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

const LIGHT_CONDITIONS = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Moyenne" },
  { value: "bright", label: "Forte" },
  { value: "direct", label: "Directe" }
];

const COMMON_PLANTS = [
  "Monstera Deliciosa",
  "Pothos",
  "Sansevieria",
  "Ficus Lyrata",
  "Philodendron",
  "Pilea",
  "Calathea",
  "Alocasia"
];

export default function AddPlant() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addPlant } = usePlants();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [showIdentification, setShowIdentification] = useState(false);
  const [identificationData, setIdentificationData] = useState<unknown>(null);
  const [suggestions, setSuggestions] = useState<{ name: string; species?: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const form = useForm<PlantFormData>({
    resolver: zodResolver(plantSchema),
    defaultValues: {
      light_condition: "medium",
      watering_frequency: 7,
      fertilizing_frequency: 30,
      repotting_frequency: 12,
    },
  });

  // Smart search for plant suggestions
  useEffect(() => {
    const handlePlantSearch = async () => {
      if (searchTerm.length > 2) {
        try {
          const { data: existingPlants } = await supabase
            .from('plants')
            .select('name, common_name, species, watering_frequency, fertilizing_frequency, repotting_frequency, light_condition, description, notes')
            .or(`name.ilike.%${searchTerm}%,common_name.ilike.%${searchTerm}%,species.ilike.%${searchTerm}%`)
            .limit(5);
          
          if (existingPlants && existingPlants.length > 0) {
            // Group similar plants and get most common values
            const grouped = existingPlants.reduce((acc: Record<string, typeof existingPlants>, plant) => {
              const key = plant.common_name || plant.species || plant.name;
              if (!acc[key]) {
                acc[key] = [];
              }
              acc[key].push(plant);
              return acc;
            }, {});

            const suggestions = Object.entries(grouped).map(([key, plants]: [string, typeof existingPlants]) => {
              const firstPlant = plants[0];
              const avgWatering = Math.round(plants.reduce((sum, p) => sum + (p.watering_frequency || 7), 0) / plants.length);
              const avgFertilizing = Math.round(plants.reduce((sum, p) => sum + (p.fertilizing_frequency || 30), 0) / plants.length);
              const avgRepotting = Math.round(plants.reduce((sum, p) => sum + (p.repotting_frequency || 12), 0) / plants.length);
              
              return {
                name: key,
                common_name: firstPlant.common_name,
                species: firstPlant.species,
                watering_frequency: avgWatering,
                fertilizing_frequency: avgFertilizing,
                repotting_frequency: avgRepotting,
                light_condition: firstPlant.light_condition,
                description: firstPlant.description,
                notes: firstPlant.notes,
              };
            });

            setSuggestions(suggestions);
          } else {
            setSuggestions([]);
          }
        } catch (error) {
          console.error('Error searching plants:', error);
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
      }
    };

    const debounceTimer = setTimeout(handlePlantSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  // Handle prefilled data from identification
  useEffect(() => {
    const prefillData = location.state?.prefillData;
    if (prefillData) {
      setIdentificationData(prefillData);
      
      // Use formData from webhook response if available
      const formData = prefillData.formData || prefillData;
      
      // Map AI data to form fields
      const mappedData = {
        name: formData.plantName || formData.commonName || prefillData.plantName || prefillData.commonName || "",
        common_name: formData.commonName || prefillData.commonName || "",
        species: formData.scientificName || prefillData.scientificName || "",
        room: formData.room || prefillData.room || "",
        light_condition: mapLightLevel(formData.lightLevel || prefillData.lightLevel),
        watering_frequency: formData.wateringDays || prefillData.wateringDays || 7,
        fertilizing_frequency: formData.fertilizerDays || prefillData.fertilizerDays || 30,
        repotting_frequency: formData.repottingMonths || prefillData.repottingMonths || 12,
        description: formData.description || prefillData.description || "",
        notes: formData.personalNotes || prefillData.personalNotes || "",
      };

      // Set form values only if they have meaningful values
      Object.entries(mappedData).forEach(([key, value]) => {
        if (value !== "" && value !== undefined && value !== null) {
          form.setValue(key as keyof PlantFormData, value);
        }
      });

      if (prefillData.photo_url) {
        setPhotoUrl(prefillData.photo_url);
      }
    }
  }, [location.state, form]);

  // Map light level from AI response to form values
  const mapLightLevel = (aiLightLevel?: string) => {
    if (!aiLightLevel) return "medium";
    const level = aiLightLevel.toLowerCase();
    if (level.includes("faible") || level.includes("low")) return "low";
    if (level.includes("forte") || level.includes("bright")) return "bright";
    if (level.includes("directe") || level.includes("direct")) return "direct";
    return "medium";
  };

  const onSubmit = async (data: PlantFormData) => {
    setIsSubmitting(true);
    
    // Ensure name is provided (required by addPlant function)
    const plantData = {
      ...data,
      name: data.name || "Plante sans nom",
      photo_url: photoUrl || undefined
    };
    
    const result = await addPlant(plantData);
    
    if (result) {
      navigate("/plants");
    }
    
    setIsSubmitting(false);
  };

  const fillCommonPlant = (plantName: string) => {
    form.setValue("name", plantName);
    form.setValue("common_name", plantName);
  };

  const prefillFromSuggestion = (plantData: { name?: string; common_name?: string; species?: string; light_condition?: string; watering_frequency?: number; fertilizing_frequency?: number; repotting_frequency?: number; description?: string; notes?: string }) => {
    form.setValue("name", plantData.name || "");
    form.setValue("common_name", plantData.common_name || "");
    form.setValue("species", plantData.species || "");
    form.setValue("light_condition", plantData.light_condition || "medium");
    form.setValue("watering_frequency", plantData.watering_frequency || 7);
    form.setValue("fertilizing_frequency", plantData.fertilizing_frequency || 30);
    form.setValue("repotting_frequency", plantData.repotting_frequency || 12);
    if (plantData.description) form.setValue("description", plantData.description);
    if (plantData.notes) form.setValue("notes", plantData.notes);
    
    setSuggestions([]);
    setSearchTerm("");
  };

  const handleIdentificationSuccess = (data: unknown) => {
    setIdentificationData(data);
    setShowIdentification(false);
    
    // Check action from webhook response
    if (data && typeof data === 'object' && 'action' in data && data.action === "prefill_form") {
      // 1:1 mapping from webhook data to form fields
      const webhookData = (data as { data?: Record<string, unknown> }).data || {};
      
      const mappedData = {
        name: (webhookData.plantName as string) || "",
        common_name: (webhookData.commonName as string) || "",
        species: (webhookData.scientificName as string) || "",
        room: (webhookData.room as string) || "",
        light_condition: mapLightLevel(webhookData.lightLevel as string),
        watering_frequency: (webhookData.wateringDays as number) || 7,
        fertilizing_frequency: (webhookData.fertilizerDays as number) || 30,
        repotting_frequency: (webhookData.repottingMonths as number) || 12,
        description: (webhookData.description as string) || "",
        notes: (webhookData.personalNotes as string) || "",
      };

      // Set form values only for prefill action
      Object.entries(mappedData).forEach(([key, value]) => {
        if (value !== "" && value !== undefined && value !== null) {
          form.setValue(key as keyof PlantFormData, value);
        }
      });

      if (data.photo_url) {
        setPhotoUrl(data.photo_url);
      }
    }
    // If action === "ask_manual_entry", don't prefill anything, just show banner
  };

  return (
    <AppLayout>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-success/10 via-primary/5 to-accent/10">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${addPlantHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex items-center gap-2 mb-4 justify-center lg:justify-start">
                <Sparkles className="w-6 h-6 text-success" />
                <span className="text-success font-semibold">Nouvelle Plante</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">
                Agrandissez Votre Jardin
              </h1>
              <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                Ajoutez une nouvelle compagne verte à votre collection • 
                Chaque plante raconte une histoire unique
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button onClick={() => navigate("/plants")} variant="outline" size="lg" className="bg-background/80 backdrop-blur-sm">
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Retour aux plantes
                </Button>
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="relative">
                <img 
                  src={addPlantHero} 
                  alt="Add New Plant" 
                  className="w-80 lg:w-96 h-64 lg:h-80 object-cover rounded-2xl shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-success/20 to-transparent rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-2xl py-8 px-4">

      {/* AI Identification or Smart suggestions */}
      {showIdentification ? (
        <Card className="mb-6 shadow-xl border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
          <CardContent className="pt-6">
            <PlantIdentification
              onIdentificationSuccess={handleIdentificationSuccess}
              onCancel={() => setShowIdentification(false)}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* AI Identification Button */}
          <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/5 to-success/5 shadow-lg backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-success/20 flex items-center justify-center shadow-lg">
                    <Bot className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Identifier avec l'IA</h3>
                    <p className="text-sm text-muted-foreground">
                      Prenez une photo et laissez l'IA pré-remplir le formulaire
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={() => setShowIdentification(true)}
                  className="gradient-primary shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  📷 Identifier
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Identification Success Banner - for prefill_form action */}
          {identificationData && identificationData.action === "prefill_form" && (
            <Card className="mb-6 border-success/30 bg-gradient-to-br from-success/10 to-primary/5 shadow-lg backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-success/20 to-primary/20 flex items-center justify-center shadow-lg">
                      <Sparkles className="w-6 h-6 text-success" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-success text-lg">
                        {identificationData.data?.plantName || "Plante identifiée !"}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        ✅ Identifiée avec {identificationData.confidence || 0}% de confiance - 
                        Le formulaire a été pré-rempli automatiquement
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setIdentificationData(null);
                      form.reset();
                      setPhotoUrl("");
                    }}
                    className="hover:shadow-md transition-all duration-200"
                  >
                    Réinitialiser
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Manual Entry Suggestion - for ask_manual_entry action */}
          {identificationData && identificationData.action === "ask_manual_entry" && (
            <Card className="mb-6 border-warning/30 bg-gradient-to-br from-warning/10 to-accent/5 shadow-lg backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-warning/20 to-accent/20 flex items-center justify-center shadow-lg">
                    <Leaf className="w-6 h-6 text-warning" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-warning text-lg">Identification impossible</h3>
                    <p className="text-sm text-muted-foreground">
                      L'IA n'a pas pu identifier cette plante. Pas de problème ! 
                      Remplissez le formulaire ci-dessous manuellement.
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIdentificationData(null)}
                    className="hover:shadow-md transition-all duration-200"
                  >
                    OK
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Smart Plant Search */}
          <Card className="mb-6 shadow-lg border-primary/20 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Recherche intelligente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Chercher une plante similaire dans votre BDD..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-primary/20 focus:border-primary/40 bg-background/50 backdrop-blur-sm"
                />
              </div>
              
              {/* AI-powered suggestions */}
              {suggestions.length > 0 && (
                <div className="space-y-3 mb-4">
                  <h4 className="text-sm font-medium text-muted-foreground">Suggestions basées sur votre collection :</h4>
                  <div className="space-y-2">
                    {suggestions.map((plant, index) => (
                      <PlantSuggestionCard
                        key={index}
                        plant={plant}
                        onClick={prefillFromSuggestion}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Quick suggestions */}
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Plantes populaires :</h4>
                <div className="flex flex-wrap gap-2">
                  {COMMON_PLANTS.map((plant) => (
                    <Button
                      key={plant}
                      variant="outline"
                      size="sm"
                      onClick={() => fillCommonPlant(plant)}
                      className="text-sm transition-all duration-200 hover:shadow-md hover:scale-105 bg-background/50 backdrop-blur-sm border-primary/20 hover:border-primary/40"
                    >
                      {plant}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Form */}
      <Card className="shadow-xl border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Essential Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom de la plante *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="ex: Ma belle Monstera"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="common_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom commun</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="ex: Monstera Deliciosa"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="species"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Espèce (nom scientifique)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="ex: Monstera deliciosa"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="room"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pièce</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir une pièce" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ROOMS.map((room) => (
                            <SelectItem key={room} value={room}>
                              {room}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="light_condition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Luminosité</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LIGHT_CONDITIONS.map((condition) => (
                            <SelectItem key={condition.value} value={condition.value}>
                              {condition.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Care Schedule */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Programme d'entretien</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="watering_frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Arrosage (jours)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            min="1"
                            max="30"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 7)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fertilizing_frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fertilisant (jours)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            min="7"
                            max="365"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="repotting_frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rempotage (mois)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            min="6"
                            max="60"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 12)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Optional Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informations supplémentaires</h3>
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Décrivez votre plante..."
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes personnelles</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Vos notes sur cette plante..."
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Photo Upload */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Photo de la plante</h3>
                <ImprovedImageUpload
                  value={photoUrl}
                  onChange={setPhotoUrl}
                  onRemove={() => setPhotoUrl("")}
                  disabled={isSubmitting}
                  plantName={form.getValues("name") || "plante"}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/plants")}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-w-[120px]"
                >
                  {isSubmitting ? "Ajout..." : "Ajouter la plante"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}