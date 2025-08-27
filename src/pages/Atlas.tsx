import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Leaf, 
  Droplets, 
  Sun, 
  Clock, 
  Filter,
  BookOpen,
  Star
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from "@/integrations/supabase/client";

interface Plant {
  id: number;
  plant_name: string;
  common_name: string;
  scientific_name: string;
  description: string;
  light_level: string;
  watering_days: number;
  fertilizer_days: number;
  repotting_months: number;
  care_notes: string;
}

const Atlas = () => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [filteredPlants, setFilteredPlants] = useState<Plant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlants();
  }, []);

  useEffect(() => {
    filterPlants();
  }, [searchTerm, selectedFilter, plants]);

  const fetchPlants = async () => {
    try {
      const { data, error } = await supabase
        .from('plantes')
        .select('*')
        .order('plant_name', { ascending: true });

      if (error) throw error;
      setPlants(data || []);
    } catch (error) {
      console.error('Error fetching plants:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPlants = () => {
    let filtered = plants;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(plant => 
        plant.plant_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plant.common_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plant.scientific_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedFilter !== "all") {
      filtered = filtered.filter(plant => {
        switch (selectedFilter) {
          case "low-light":
            return plant.light_level?.toLowerCase().includes("low") || plant.light_level?.toLowerCase().includes("faible");
          case "medium-light":
            return plant.light_level?.toLowerCase().includes("medium") || plant.light_level?.toLowerCase().includes("modéré");
          case "bright-light":
            return plant.light_level?.toLowerCase().includes("bright") || plant.light_level?.toLowerCase().includes("fort");
          case "easy-care":
            return plant.watering_days >= 7;
          case "frequent-care":
            return plant.watering_days <= 3;
          default:
            return true;
        }
      });
    }

    setFilteredPlants(filtered);
  };

  const getLightIcon = (lightLevel: string) => {
    if (lightLevel?.toLowerCase().includes("low") || lightLevel?.toLowerCase().includes("faible")) {
      return <Sun className="w-4 h-4 text-muted-foreground" />;
    } else if (lightLevel?.toLowerCase().includes("bright") || lightLevel?.toLowerCase().includes("fort")) {
      return <Sun className="w-4 h-4 text-amber-500" />;
    } else {
      return <Sun className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getCareLevel = (wateringDays: number) => {
    if (wateringDays <= 3) return { text: "Exigeant", variant: "destructive" as const };
    if (wateringDays <= 7) return { text: "Modéré", variant: "default" as const };
    return { text: "Facile", variant: "secondary" as const };
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-muted rounded"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary/10 via-accent/5 to-success/10 border-b border-border/50">
          <div className="container mx-auto px-4 py-12">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
                <BookOpen className="w-4 h-4" />
                <span className="text-sm font-medium">Atlas des Plantes</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                Découvrez votre encyclopédie végétale
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Plus de <span className="text-primary font-semibold">{plants.length}</span> espèces référencées avec leurs conseils d'entretien personnalisés
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une plante (nom, nom commun, nom scientifique...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("all")}
              >
                Toutes
              </Button>
              <Button
                variant={selectedFilter === "low-light" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("low-light")}
              >
                Faible lumière
              </Button>
              <Button
                variant={selectedFilter === "medium-light" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("medium-light")}
              >
                Lumière modérée
              </Button>
              <Button
                variant={selectedFilter === "bright-light" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("bright-light")}
              >
                Pleine lumière
              </Button>
              <Button
                variant={selectedFilter === "easy-care" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("easy-care")}
              >
                Facile d'entretien
              </Button>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              {filteredPlants.length} plante{filteredPlants.length !== 1 ? 's' : ''} trouvée{filteredPlants.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Plants Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlants.map((plant) => (
              <Card 
                key={plant.id} 
                className="hover:shadow-lg transition-all duration-300 hover:scale-[1.02] bg-card/80 backdrop-blur-sm border border-border/50"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-bold text-card-foreground mb-1 line-clamp-2">
                        {plant.plant_name || 'Nom non disponible'}
                      </CardTitle>
                      {plant.common_name && (
                        <p className="text-primary font-medium text-sm mb-2">
                          {plant.common_name}
                        </p>
                      )}
                      {plant.scientific_name && (
                        <p className="text-muted-foreground text-sm italic">
                          {plant.scientific_name}
                        </p>
                      )}
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-success/20 rounded-xl flex items-center justify-center shrink-0 ml-4">
                      <Leaf className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {plant.description && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {plant.description}
                    </p>
                  )}

                  {/* Care Info */}
                  <div className="space-y-3">
                    {plant.light_level && (
                      <div className="flex items-center gap-2">
                        {getLightIcon(plant.light_level)}
                        <span className="text-sm text-muted-foreground">
                          {plant.light_level}
                        </span>
                      </div>
                    )}
                    
                    {plant.watering_days && (
                      <div className="flex items-center gap-2">
                        <Droplets className="w-4 h-4 text-blue-500" />
                        <span className="text-sm text-muted-foreground">
                          Arrosage tous les {plant.watering_days} jour{plant.watering_days > 1 ? 's' : ''}
                        </span>
                      </div>
                    )}

                    {plant.fertilizer_days && (
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-muted-foreground">
                          Fertilisant tous les {plant.fertilizer_days} jour{plant.fertilizer_days > 1 ? 's' : ''}
                        </span>
                      </div>
                    )}

                    {plant.repotting_months && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-orange-500" />
                        <span className="text-sm text-muted-foreground">
                          Rempotage tous les {plant.repotting_months} mois
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Care Level Badge */}
                  {plant.watering_days && (
                    <div className="pt-2 border-t border-border/50">
                      <Badge variant={getCareLevel(plant.watering_days).variant} className="text-xs">
                        Niveau: {getCareLevel(plant.watering_days).text}
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredPlants.length === 0 && !loading && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Aucune plante trouvée</h3>
              <p className="text-muted-foreground mb-6">
                Essayez d'ajuster vos critères de recherche ou vos filtres
              </p>
              <Button variant="outline" onClick={() => {
                setSearchTerm("");
                setSelectedFilter("all");
              }}>
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Atlas;