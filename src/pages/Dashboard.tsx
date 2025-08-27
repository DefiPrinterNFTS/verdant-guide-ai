import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Droplets, 
  Leaf, 
  TrendingUp, 
  Bell,
  Plus,
  Camera,
  MessageSquare,
  BarChart3,
  Crown,
  BookOpen
} from "lucide-react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { usePlants } from "@/hooks/usePlants";
import { useFirstPlantModal } from "@/hooks/useFirstPlantModal";
import SubscriptionUpgradeModal from "@/components/SubscriptionUpgradeModal";
import dashboardHero from "@/assets/dashboard-nature-hero.jpg";

const Dashboard = () => {
  const { plants, loading, getStats, getPlantsNeedingCare, logCare } = usePlants();
  const { showModal, closeModal, handleContinueFree, handleUpgrade } = useFirstPlantModal();
  const stats = getStats();
  const plantsNeedingCare = getPlantsNeedingCare();

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-1/4 mb-2"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-accent/5 to-success/10">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${dashboardHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex items-center gap-2 mb-4 justify-center lg:justify-start">
                <BarChart3 className="w-6 h-6 text-primary" />
                <span className="text-primary font-semibold">Tableau de Bord</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                Votre jardin intelligent
              </h1>
              <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                Votre jardin intelligent : {stats.totalPlants} plante{stats.totalPlants !== 1 ? 's' : ''} accompagnée{stats.totalPlants !== 1 ? 's' : ''}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/plants/add">
                  <Button size="lg" className="gradient-primary shadow-lg hover:shadow-xl transition-all duration-300">
                    <Plus className="w-5 h-5 mr-2" />
                    Ajouter une plante
                  </Button>
                </Link>
            <Button variant="outline" size="lg" className="gap-2" asChild>
              <Link to="/atlas">
                <BookOpen className="w-5 h-5" />
                Atlas des plantes
              </Link>
            </Button>
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="relative">
                <img 
                  src={dashboardHero} 
                  alt="Dashboard Overview" 
                  className="w-80 lg:w-96 h-64 lg:h-80 object-cover rounded-2xl shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plantes totales</CardTitle>
              <Leaf className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPlants}</div>
              <p className="text-xs text-muted-foreground">plantes actives</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Actions aujourd'hui</CardTitle>
              <Calendar className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.plantsNeedingCare}</div>
              <p className="text-xs text-muted-foreground">soins nécessaires</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plantes en santé</CardTitle>
              <TrendingUp className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.healthyPlants}</div>
              <p className="text-xs text-muted-foreground">en bonne santé</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Attention requise</CardTitle>
              <Bell className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.warningPlants + stats.sickPlants}</div>
              <p className="text-xs text-muted-foreground">plantes à surveiller</p>
            </CardContent>
          </Card>
        </div>

        {/* Today's Tasks */}
        {plantsNeedingCare.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Soins urgents</CardTitle>
              <CardDescription>Vos plantes ont besoin d'attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {plantsNeedingCare.slice(0, 5).map((plant) => (
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-card hover:bg-muted/30 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Leaf className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{plant.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {plant.next_watering && plant.next_watering <= new Date().toISOString().split('T')[0] && "Arrosage nécessaire"}
                          {plant.next_fertilizing && plant.next_fertilizing <= new Date().toISOString().split('T')[0] && "Fertilisation nécessaire"}
                          {plant.next_repotting && plant.next_repotting <= new Date().toISOString().split('T')[0] && "Rempotage nécessaire"}
                        </p>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => logCare(plant.id, 'watering')} className="shadow-sm">
                      Marquer fait
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>Raccourcis vers vos fonctionnalités favorites</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-16 flex flex-col space-y-2 hover:bg-muted/60" asChild>
                  <Link to="/chat">
                    <MessageSquare className="h-5 w-5" />
                    <span className="text-sm font-medium">Chat IA</span>
                  </Link>
                </Button>
                <div className="h-16 flex flex-col items-center justify-center space-y-1 border border-dashed border-primary/50 rounded-md bg-muted/20">
                  <Crown className="h-4 w-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Expert IA</span>
                  <Badge variant="secondary" className="text-xs px-1 py-0">Premium</Badge>
                </div>
                <Button variant="outline" className="h-16 flex flex-col space-y-2 hover:bg-muted/60" asChild>
                  <Link to="/calendar">
                    <Calendar className="h-5 w-5" />
                    <span className="text-sm font-medium">Calendrier</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-16 flex flex-col space-y-2 hover:bg-muted/60" asChild>
                  <Link to="/plants/add">
                    <Leaf className="h-5 w-5" />
                    <span className="text-sm font-medium">Nouvelle Plante</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dernières plantes</CardTitle>
              <CardDescription>Vos ajouts récents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {plants.slice(0, 4).map((plant) => (
                  <div key={plant.id} className="flex items-center justify-between hover:bg-muted/30 p-2 rounded-lg transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Leaf className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{plant.name}</p>
                        <p className="text-xs text-muted-foreground">{plant.species || 'Espèce inconnue'}</p>
                      </div>
                    </div>
                    <Badge variant={plant.health_status === 'healthy' ? 'default' : 'secondary'} className="text-xs">
                      {plant.health_status === 'healthy' ? 'Saine' : 'Attention'}
                    </Badge>
                  </div>
                ))}
                {plants.length === 0 && (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4 border">
                      <Leaf className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground mb-4">Aucune plante ajoutée</p>
                    <Link to="/plants/add">
                      <Button className="shadow-sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Ajouter votre première plante
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* First Plant Upgrade Modal */}
      <SubscriptionUpgradeModal
        isOpen={showModal}
        onClose={closeModal}
        onContinueFree={handleContinueFree}
        onUpgrade={handleUpgrade}
      />
    </AppLayout>
  );
};

export default Dashboard;