import { useState } from "react";
import { Plus, Search, Filter, Grid3X3, List, AlertCircle, Sparkles, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlantCard } from "@/components/PlantCard";
import { usePlants } from "@/hooks/usePlants";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import plantsBg from "@/assets/plants-bg.jpg";
import plantHero from "@/assets/plant-hero.jpg";
import { useToast } from "@/components/ui/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
export default function Plants() {
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const {
    plants,
    loading,
    deletePlant,
    markPlantWateredToday,
    markPlantFertilizedToday,
    markPlantRepottedToday
  } = usePlants();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'healthy' | 'warning' | 'sick' | 'needs_care'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    plantId: string | null;
  }>({
    open: false,
    plantId: null
  });
  const MAX_FREE_PLANTS = 5;
  const isAtFreeLimit = plants.length >= MAX_FREE_PLANTS;
  const handleAddPlant = () => {
    if (isAtFreeLimit) {
      toast({
        title: "Limite atteinte",
        description: "Version gratuite limitée à 5 plantes. Passez au Premium pour des plantes illimitées !",
        duration: 4000
      });
      return;
    }
    navigate('/plants/add');
  };

  // Filter plants based on current filters
  const filteredPlants = plants.filter(plant => {
    // Search filter
    if (searchQuery && !plant.name.toLowerCase().includes(searchQuery.toLowerCase()) && !plant.common_name?.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Status filter
    if (filter === 'all') return true;
    if (filter === 'healthy' || filter === 'warning' || filter === 'sick') {
      return plant.health_status === filter;
    }
    if (filter === 'needs_care') {
      const today = new Date().toISOString().split('T')[0];
      return plant.next_watering && plant.next_watering <= today || plant.next_fertilizing && plant.next_fertilizing <= today || plant.next_repotting && plant.next_repotting <= today;
    }
    return true;
  });
  const handleDeletePlant = async (plantId: string) => {
    setDeleteDialog({
      open: true,
      plantId
    });
  };
  const confirmDelete = async () => {
    if (deleteDialog.plantId) {
      await deletePlant(deleteDialog.plantId);
    }
    setDeleteDialog({
      open: false,
      plantId: null
    });
  };
  if (loading) {
    return <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>;
  }
  return <AppLayout>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary-light/5 to-success/10">
        <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `url(${plantsBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }} />
        <div className="relative container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex items-center gap-2 mb-4 justify-center lg:justify-start">
                <Sparkles className="w-8 h-8 text-primary rounded-none" />
                <span className="text-primary text-4xl font-bold text-justify px-[15px]">Mes Plantes</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent"></h1>
              <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                {plants.length} plante{plants.length !== 1 ? 's' : ''} dans votre collection • 
                Suivez, soignez et faites prospérer vos plantes avec style
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button onClick={handleAddPlant} size="lg" className={`gradient-primary shadow-lg hover:shadow-xl transition-all duration-300 ${isAtFreeLimit ? 'opacity-75' : ''}`} disabled={isAtFreeLimit}>
                  <Plus className="w-5 h-5 mr-2" />
                  Ajouter une plante
                  {isAtFreeLimit && <Crown className="w-4 h-4 ml-2" />}
                </Button>
                <Button variant="outline" size="lg" className="bg-background/80 backdrop-blur-sm">
                  <Search className="w-5 h-5 mr-2" />
                  Parcourir
                </Button>
              </div>
              {isAtFreeLimit && <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Crown className="w-4 h-4 text-primary" />
                    <Badge variant="secondary" className="text-xs">Premium</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Vous avez atteint la limite de 5 plantes. Passez au Premium pour des plantes illimitées !
                  </p>
                </div>}
            </div>
            <div className="flex-shrink-0">
              <div className="relative">
                <img src={plantHero} alt="Plant Care" className="w-80 lg:w-96 h-64 lg:h-80 object-cover rounded-2xl shadow-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">

        {/* Filters and Search */}
        <Card className="mb-8 shadow-lg border-0 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Rechercher une plante..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
              </div>

              {/* Filter Buttons */}
              <div className="flex gap-2 flex-wrap">
                {[{
                key: 'all',
                label: 'Toutes',
                count: plants.length
              }, {
                key: 'needs_care',
                label: 'Besoin de soins',
                count: plants.filter(p => {
                  const today = new Date().toISOString().split('T')[0];
                  return p.next_watering && p.next_watering <= today || p.next_fertilizing && p.next_fertilizing <= today || p.next_repotting && p.next_repotting <= today;
                }).length
              }, {
                key: 'healthy',
                label: 'En santé',
                count: plants.filter(p => p.health_status === 'healthy').length
              }, {
                key: 'warning',
                label: 'Attention',
                count: plants.filter(p => p.health_status === 'warning').length
              }, {
                key: 'sick',
                label: 'Malades',
                count: plants.filter(p => p.health_status === 'sick').length
              }].map(filterOption => <Button key={filterOption.key} variant={filter === filterOption.key ? "default" : "outline"} size="sm" onClick={() => setFilter(filterOption.key as 'all' | 'healthy' | 'warning' | 'sick')} className="whitespace-nowrap">
                    {filterOption.label} ({filterOption.count})
                  </Button>)}
              </div>

              {/* View Mode Toggle */}
              <div className="flex gap-1 border rounded-lg p-1">
                <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewMode('grid')} className="px-3">
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewMode('list')} className="px-3">
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plants Grid/List */}
        {filteredPlants.length === 0 ? <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="plants-pattern w-24 h-24 rounded-full flex items-center justify-center mb-6">
                <AlertCircle className="w-12 h-12 text-primary/60" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                {searchQuery || filter !== 'all' ? 'Aucune plante trouvée' : 'Votre jardin vous attend'}
              </h3>
              <p className="text-muted-foreground mb-8 max-w-md text-lg">
                {searchQuery || filter !== 'all' ? 'Essayez de modifier vos critères de recherche ou vos filtres.' : 'Commencez votre aventure végétale en ajoutant votre première plante.'}
              </p>
              {!searchQuery && filter === 'all' && <Button onClick={handleAddPlant} size="lg" className={`gradient-primary shadow-lg ${isAtFreeLimit ? 'opacity-75' : ''}`} disabled={isAtFreeLimit}>
                  <Plus className="w-5 h-5 mr-2" />
                  Ajouter ma première plante
                  {isAtFreeLimit && <Crown className="w-4 h-4 ml-2" />}
                </Button>}
            </CardContent>
          </Card> : <div className="fade-in">
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8' : 'space-y-6'}>
              {filteredPlants.map((plant, index) => <div key={plant.id} className="slide-up" style={{
            animationDelay: `${index * 0.1}s`
          }}>
                  <PlantCard plant={plant} onWaterToday={markPlantWateredToday} onFertilizeToday={markPlantFertilizedToday} onRepotToday={markPlantRepottedToday} onView={plant => navigate(`/plants/${plant.id}`)} onEdit={plant => navigate(`/plants/${plant.id}/edit`)} onDelete={handleDeletePlant} />
                </div>)}
            </div>
          </div>}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={open => setDeleteDialog({
      open,
      plantId: null
    })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette plante ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La plante et tout son historique de soins seront définitivement supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>;
}