import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Trash2, Droplets, Leaf, Calendar, MapPin, Sun, Activity, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePlants } from "@/hooks/usePlants";
import AppLayout from "@/components/layout/AppLayout";
import { PlantProgressGauge } from "@/components/PlantProgressGauge";
import plantDetailHero from "@/assets/plant-detail-hero.jpg";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const healthStatusConfig = {
  healthy: { label: "En santé", variant: "default" as const, color: "text-green-600" },
  warning: { label: "Attention", variant: "secondary" as const, color: "text-yellow-600" },
  sick: { label: "Malade", variant: "destructive" as const, color: "text-red-600" },
};

const lightConditionLabels = {
  low: "Faible",
  medium: "Modérée", 
  bright: "Vive",
  direct: "Directe"
};

export default function PlantDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    plants, 
    loading, 
    deletePlant,
    markPlantWateredToday,
    markPlantFertilizedToday,
    markPlantRepottedToday
  } = usePlants();
  
  const [deleteDialog, setDeleteDialog] = useState(false);
  
  const plant = plants.find(p => p.id === id);

  useEffect(() => {
    if (!loading && !plant) {
      navigate('/plants');
    }
  }, [loading, plant, navigate]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!plant) {
    return null;
  }

  const handleDelete = async () => {
    await deletePlant(plant.id);
    navigate('/plants');
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Jamais";
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const getDaysUntil = (dateString: string | null) => {
    if (!dateString) return null;
    const today = new Date();
    const targetDate = new Date(dateString);
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateCareProgress = (lastDate: string | null, frequency: number, nextDate: string | null): number => {
    if (!lastDate || !nextDate) return 100;
    
    const last = new Date(lastDate);
    const next = new Date(nextDate);
    const today = new Date();
    
    const totalDays = Math.ceil((next.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    const daysPassed = Math.ceil((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    
    const progress = Math.max(0, Math.min(100, 100 - (daysPassed / totalDays) * 100));
    return progress;
  };

  // Calculate progress for each care type
  const wateringProgress = calculateCareProgress(plant?.last_watering, plant?.watering_frequency || 7, plant?.next_watering);
  const fertilizingProgress = calculateCareProgress(plant?.last_fertilizing, plant?.fertilizing_frequency || 30, plant?.next_fertilizing);
  const repottingProgress = calculateCareProgress(plant?.last_repotting, (plant?.repotting_frequency || 12) * 30, plant?.next_repotting);

  return (
    <AppLayout>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-success/5 to-accent/10">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${plantDetailHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex items-center gap-2 mb-4 justify-center lg:justify-start">
                <Eye className="w-6 h-6 text-primary" />
                <span className="text-primary font-semibold">Profil Plante</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
                {plant.name}
              </h1>
              <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                {plant.common_name || plant.species || 'Votre compagne verte'} • 
                Suivez chaque détail de son évolution et de ses besoins
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button onClick={() => navigate(`/plants/${plant.id}/edit`)} size="lg" className="gradient-primary shadow-lg hover:shadow-xl transition-all duration-300">
                  <Edit className="w-5 h-5 mr-2" />
                  Modifier la plante
                </Button>
                <Button onClick={() => navigate('/plants')} variant="outline" size="lg" className="bg-background/80 backdrop-blur-sm">
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Toutes les plantes
                </Button>
                <Button onClick={() => setDeleteDialog(true)} variant="destructive" size="lg" className="bg-destructive/80 backdrop-blur-sm hover:bg-destructive">
                  <Trash2 className="w-5 h-5 mr-2" />
                  Supprimer
                </Button>
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="relative">
                <img 
                  src={plant.photo_url || plantDetailHero} 
                  alt={plant.name} 
                  className="w-80 lg:w-96 h-64 lg:h-80 object-cover rounded-2xl shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photo & Basic Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Photo */}
                  <div className="flex-shrink-0">
                    <div className="w-48 h-48 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                      {plant.photo_url ? (
                        <img 
                          src={plant.photo_url} 
                          alt={plant.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Leaf className="w-16 h-16 text-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {plant.species && (
                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground mb-1">Espèce</h3>
                    <p>{plant.species}</p>
                  </div>
                )}

                {plant.common_name && (
                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground mb-1">Nom commun</h3>
                    <p>{plant.common_name}</p>
                  </div>
                      )}
                      
                      {plant.room && (
                        <div>
                          <h3 className="font-semibold text-sm text-muted-foreground mb-1">Emplacement</h3>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <p>{plant.room}</p>
                          </div>
                        </div>
                      )}

                      <div>
                        <h3 className="font-semibold text-sm text-muted-foreground mb-1">État de santé</h3>
                        <Badge variant={healthStatusConfig[plant.health_status as keyof typeof healthStatusConfig]?.variant || "secondary"}>
                          <Activity className="w-3 h-3 mr-1" />
                          {healthStatusConfig[plant.health_status as keyof typeof healthStatusConfig]?.label || plant.health_status}
                        </Badge>
                      </div>

                      {plant.light_condition && (
                        <div>
                          <h3 className="font-semibold text-sm text-muted-foreground mb-1">Luminosité</h3>
                          <div className="flex items-center gap-2">
                            <Sun className="w-4 h-4 text-muted-foreground" />
                            <p>{lightConditionLabels[plant.light_condition as keyof typeof lightConditionLabels] || plant.light_condition}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {plant.description && (
                      <div>
                        <h3 className="font-semibold text-sm text-muted-foreground mb-1">Description</h3>
                        <p className="text-sm">{plant.description}</p>
                      </div>
                    )}

                    {plant.notes && (
                      <div>
                        <h3 className="font-semibold text-sm text-muted-foreground mb-1">Notes</h3>
                        <p className="text-sm">{plant.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Care Schedule with Progress */}
            <Card className="card-modern">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Calendrier des soins
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Watering */}
                  <div className="p-4 border rounded-xl bg-gradient-to-r from-blue-50/50 to-transparent">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Droplets className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Arrosage</h4>
                          <p className="text-sm text-muted-foreground">
                            Tous les {plant.watering_frequency} jours
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {plant.next_watering && (
                          <div>
                            <p className="text-sm font-medium">
                              {getDaysUntil(plant.next_watering) === 0 && "Aujourd'hui"}
                              {getDaysUntil(plant.next_watering)! > 0 && `Dans ${getDaysUntil(plant.next_watering)} jour(s)`}
                              {getDaysUntil(plant.next_watering)! < 0 && (
                                <span className="text-destructive">En retard de {Math.abs(getDaysUntil(plant.next_watering)!)} jour(s)</span>
                              )}
                            </p>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => markPlantWateredToday(plant.id)}
                              className="mt-2 hover:bg-blue-50"
                            >
                              Arroser maintenant
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <PlantProgressGauge 
                        value={wateringProgress} 
                        showLabel 
                        label={`Dernier arrosage: ${formatDate(plant.last_watering)}`}
                      />
                    </div>
                  </div>

                  {/* Fertilizing */}
                  <div className="p-4 border rounded-xl bg-gradient-to-r from-green-50/50 to-transparent">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Leaf className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Fertilisation</h4>
                          <p className="text-sm text-muted-foreground">
                            Tous les {plant.fertilizing_frequency} jours
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {plant.next_fertilizing && (
                          <div>
                            <p className="text-sm font-medium">
                              {getDaysUntil(plant.next_fertilizing) === 0 && "Aujourd'hui"}
                              {getDaysUntil(plant.next_fertilizing)! > 0 && `Dans ${getDaysUntil(plant.next_fertilizing)} jour(s)`}
                              {getDaysUntil(plant.next_fertilizing)! < 0 && (
                                <span className="text-destructive">En retard de {Math.abs(getDaysUntil(plant.next_fertilizing)!)} jour(s)</span>
                              )}
                            </p>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => markPlantFertilizedToday(plant.id)}
                              className="mt-2 hover:bg-green-50"
                            >
                              Fertiliser maintenant
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <PlantProgressGauge 
                        value={fertilizingProgress} 
                        showLabel 
                        label={`Dernière fertilisation: ${formatDate(plant.last_fertilizing)}`}
                      />
                    </div>
                  </div>

                  {/* Repotting */}
                  <div className="p-4 border rounded-xl bg-gradient-to-r from-purple-50/50 to-transparent">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <Calendar className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Rempotage</h4>
                          <p className="text-sm text-muted-foreground">
                            Tous les {plant.repotting_frequency} mois
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {plant.next_repotting && (
                          <div>
                            <p className="text-sm font-medium">
                              {getDaysUntil(plant.next_repotting) === 0 && "Aujourd'hui"}
                              {getDaysUntil(plant.next_repotting)! > 0 && `Dans ${getDaysUntil(plant.next_repotting)} jour(s)`}
                              {getDaysUntil(plant.next_repotting)! < 0 && (
                                <span className="text-destructive">En retard de {Math.abs(getDaysUntil(plant.next_repotting)!)} jour(s)</span>
                              )}
                            </p>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => markPlantRepottedToday(plant.id)}
                              className="mt-2 hover:bg-purple-50"
                            >
                              Rempoter maintenant
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <PlantProgressGauge 
                        value={repottingProgress} 
                        showLabel 
                        label={`Dernier rempotage: ${formatDate(plant.last_repotting)}`}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => markPlantWateredToday(plant.id)}
                >
                  <Droplets className="w-4 h-4 mr-2" />
                  Arrosée aujourd'hui
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => markPlantFertilizedToday(plant.id)}
                >
                  <Leaf className="w-4 h-4 mr-2" />
                  Fertilisée aujourd'hui
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => markPlantRepottedToday(plant.id)}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Rempotée aujourd'hui
                </Button>
              </CardContent>
            </Card>

            {/* Plant Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Ajoutée le</span>
                  <span className="text-sm font-medium">
                    {new Date(plant.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Modifiée le</span>
                  <span className="text-sm font-medium">
                    {new Date(plant.updated_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer {plant.name} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La plante et tout son historique de soins seront définitivement supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}