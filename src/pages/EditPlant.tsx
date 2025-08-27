import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePlants } from "@/hooks/usePlants";
import { useToast } from "@/hooks/use-toast";
import { ImprovedImageUpload } from "@/components/ImprovedImageUpload";
import AppLayout from "@/components/layout/AppLayout";

export default function EditPlant() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { plants, loading, updatePlant } = usePlants();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [formData, setFormData] = useState({
    name: '',
    species: '',
    common_name: '',
    room: '',
    light_condition: '',
    watering_frequency: 7,
    fertilizing_frequency: 30,
    repotting_frequency: 12,
    health_status: 'healthy',
    photo_url: '',
    description: '',
    notes: ''
  });
  
  const plant = plants.find(p => p.id === id);

  useEffect(() => {
    if (!loading && !plant) {
      navigate('/plants');
      return;
    }
    
    if (plant) {
      setFormData({
        name: plant.name || '',
        species: plant.species || '',
        common_name: plant.common_name || '',
        room: plant.room || '',
        light_condition: plant.light_condition || '',
        watering_frequency: plant.watering_frequency || 7,
        fertilizing_frequency: plant.fertilizing_frequency || 30,
        repotting_frequency: plant.repotting_frequency || 12,
        health_status: plant.health_status || 'healthy',
        photo_url: plant.photo_url || '',
        description: plant.description || '',
        notes: plant.notes || ''
      });
      setPhotoUrl(plant.photo_url || '');
    }
  }, [loading, plant, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!plant?.id) return;
    
    if (!formData.name.trim()) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Le nom de la plante est obligatoire",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const updatedData = { ...formData, photo_url: photoUrl || undefined };
      await updatePlant(plant.id, updatedData);
      navigate(`/plants/${plant.id}`);
    } catch (error) {
      console.error('Error updating plant:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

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

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate(`/plants/${plant.id}`)}
          className="p-2"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Modifier {plant.name}</h1>
          <p className="text-muted-foreground">Mettez à jour les informations de votre plante</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Informations générales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Name - Required */}
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Nom de la plante <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="ex: Ma Monstera"
                    required
                  />
                </div>

                {/* Scientific Name & Common Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="species">Nom scientifique</Label>
                    <Input
                      id="species"
                      value={formData.species}
                      onChange={(e) => setFormData(prev => ({ ...prev, species: e.target.value }))}
                      placeholder="ex: Monstera deliciosa"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="common_name">Nom commun</Label>
                    <Input
                      id="common_name"
                      value={formData.common_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, common_name: e.target.value }))}
                      placeholder="ex: Faux philodendron"
                    />
                  </div>
                </div>

                {/* Location & Light */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="room">Emplacement</Label>
                    <Input
                      id="room"
                      value={formData.room}
                      onChange={(e) => setFormData(prev => ({ ...prev, room: e.target.value }))}
                      placeholder="ex: Salon, Chambre..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="light_condition">Luminosité</Label>
                    <Select value={formData.light_condition} onValueChange={(value) => setFormData(prev => ({ ...prev, light_condition: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choisir la luminosité" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Faible</SelectItem>
                        <SelectItem value="medium">Modérée</SelectItem>
                        <SelectItem value="bright">Vive</SelectItem>
                        <SelectItem value="direct">Directe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Photo Upload */}
                <div className="space-y-2">
                  <Label>Photo de la plante</Label>
                  <ImprovedImageUpload
                    value={photoUrl}
                    onChange={setPhotoUrl}
                    onRemove={() => setPhotoUrl("")}
                    disabled={isSubmitting}
                    plantName={formData.name || "plante"}
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Description de votre plante..."
                    rows={3}
                  />
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes personnelles</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Vos observations, conseils..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Care Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Calendrier des soins</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="watering_frequency">Arrosage (jours)</Label>
                  <Input
                    id="watering_frequency"
                    type="number"
                    min="1"
                    max="365"
                    value={formData.watering_frequency}
                    onChange={(e) => setFormData(prev => ({ ...prev, watering_frequency: parseInt(e.target.value) || 7 }))}
                  />
                  <p className="text-xs text-muted-foreground">Tous les combien de jours arroser</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fertilizing_frequency">Fertilisation (jours)</Label>
                  <Input
                    id="fertilizing_frequency"
                    type="number"
                    min="1"
                    max="365"
                    value={formData.fertilizing_frequency}
                    onChange={(e) => setFormData(prev => ({ ...prev, fertilizing_frequency: parseInt(e.target.value) || 30 }))}
                  />
                  <p className="text-xs text-muted-foreground">Tous les combien de jours fertiliser</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="repotting_frequency">Rempotage (mois)</Label>
                  <Input
                    id="repotting_frequency"
                    type="number"
                    min="1"
                    max="36"
                    value={formData.repotting_frequency}
                    onChange={(e) => setFormData(prev => ({ ...prev, repotting_frequency: parseInt(e.target.value) || 12 }))}
                  />
                  <p className="text-xs text-muted-foreground">Tous les combien de mois rempoter</p>
                </div>
              </CardContent>
            </Card>

            {/* Health Status */}
            <Card>
              <CardHeader>
                <CardTitle>État de santé</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={formData.health_status} onValueChange={(value) => setFormData(prev => ({ ...prev, health_status: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="healthy">En santé</SelectItem>
                    <SelectItem value="warning">Attention</SelectItem>
                    <SelectItem value="sick">Malade</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sauvegarde...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder
                      </>
                    )}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate(`/plants/${plant.id}`)}
                  >
                    Annuler
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
    </AppLayout>
  );
}