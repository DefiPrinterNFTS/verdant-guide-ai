import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';
import { Tables } from '@/integrations/supabase/types';
import { 
  createPlant, 
  updatePlant as updatePlantApi, 
  deletePlant as deletePlantApi,
  markWateredToday,
  markFertilizedToday,
  markRepottedToday,
  extractPlantId,
  PlantData
} from '@/services/plantApi';

// Use the generated types from Supabase
export type Plant = Tables<'plants'>;
export type CareLog = Tables<'care_logs'>;

export const usePlants = () => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch plants
  const fetchPlants = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('plants')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setPlants(data || []);
    } catch (error: unknown) {
      console.error('Error fetching plants:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger vos plantes",
      });
    } finally {
      setLoading(false);
    }
  };

  // Add plant
  const addPlant = async (plantData: {
    name: string;
    species?: string;
    common_name?: string;
    photo_url?: string;
    description?: string;
    room?: string;
    light_condition?: string;
    watering_frequency?: number;
    fertilizing_frequency?: number;
    repotting_frequency?: number;
    health_status?: string;
    notes?: string;
  }) => {
    if (!user) return null;

    try {
      // Transform data to match API contract
      const apiData: PlantData = {
        name: plantData.name,
        species: plantData.species,
        common_name: plantData.common_name,
        room: plantData.room,
        light_condition: (plantData.light_condition as 'low' | 'medium' | 'high') || 'medium',
        wateringFreq: plantData.watering_frequency || 7,
        fertilizingFreq: plantData.fertilizing_frequency || 30,
        repottingFreq: plantData.repotting_frequency || 12,
        health_status: (plantData.health_status as 'healthy' | 'needs_attention' | 'critical') || 'healthy',
        notes: plantData.notes,
        photo_url: plantData.photo_url,
        description: plantData.description,
      };

      const response = await createPlant(user.id, apiData);
      
      // Refresh plants list to get updated data
      await fetchPlants();
      
      toast({
        title: "Plante ajoutée",
        description: `${plantData.name} a été ajouté à votre collection`,
      });

      return response;
    } catch (error: unknown) {
      console.error('Error adding plant:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible d'ajouter la plante",
      });
      return null;
    }
  };

  // Update plant
  const updatePlant = async (plantId: string, updates: Partial<Plant>) => {
    if (!user) return null;

    try {
      // Transform updates to match API contract
      const apiUpdates: Partial<PlantData> = {};
      
      if (updates.name) apiUpdates.name = updates.name;
      if (updates.species) apiUpdates.species = updates.species;
      if (updates.common_name) apiUpdates.common_name = updates.common_name;
      if (updates.room) apiUpdates.room = updates.room;
      if (updates.light_condition) apiUpdates.light_condition = updates.light_condition as 'low' | 'medium' | 'high';
      if (updates.watering_frequency) apiUpdates.wateringFreq = updates.watering_frequency;
      if (updates.fertilizing_frequency) apiUpdates.fertilizingFreq = updates.fertilizing_frequency;
      if (updates.repotting_frequency) apiUpdates.repottingFreq = updates.repotting_frequency;
      if (updates.health_status) apiUpdates.health_status = updates.health_status as 'healthy' | 'needs_attention' | 'critical';
      if (updates.notes) apiUpdates.notes = updates.notes;
      if (updates.photo_url) apiUpdates.photo_url = updates.photo_url;
      if (updates.description) apiUpdates.description = updates.description;
      if (updates.last_watering) apiUpdates.last_watering = updates.last_watering;
      if (updates.last_fertilizing) apiUpdates.last_fertilizing = updates.last_fertilizing;
      if (updates.last_repotting) apiUpdates.last_repotting = updates.last_repotting;

      const response = await updatePlantApi(user.id, plantId, apiUpdates);
      
      // Refresh plants list to get updated data
      await fetchPlants();
      
      toast({
        title: "Plante mise à jour",
        description: "Les informations ont été sauvegardées",
      });

      return response;
    } catch (error: unknown) {
      console.error('Error updating plant:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de modifier la plante",
      });
      return null;
    }
  };

  // Delete plant
  const deletePlant = async (plantId: string) => {
    if (!user) return false;

    try {
      await deletePlantApi(user.id, plantId);
      
      // Remove from local state immediately for better UX
      setPlants(prev => prev.filter(p => p.id !== plantId));
      
      toast({
        title: "Plante supprimée",
        description: "La plante a été retirée de votre collection",
      });

      return true;
    } catch (error: unknown) {
      console.error('Error deleting plant:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de supprimer la plante",
      });
      return false;
    }
  };

  // Log care action
  const logCare = async (plantId: string, careType: string, notes?: string) => {
    if (!user) return false;

    try {
      // Insert care log
      const { error: logError } = await supabase
        .from('care_logs')
        .insert({
          plant_id: plantId,
          user_id: user.id,
          care_type: careType,
          notes: notes,
        });

      if (logError) {
        throw logError;
      }

      // Update next care date using the database function
      const { error: updateError } = await supabase.rpc('update_next_care_date', {
        p_plant_id: plantId,
        p_care_type: careType
      });

      if (updateError) {
        console.error('Error updating care date:', updateError);
      }

      // Refresh plants to get updated dates
      await fetchPlants();
      
      const careTypeNames = {
        'watering': 'Arrosage',
        'fertilizing': 'Fertilisation', 
        'repotting': 'Rempotage',
        'pruning': 'Taille',
        'other': 'Soin'
      };

      toast({
        title: "Soin enregistré",
        description: `${careTypeNames[careType as keyof typeof careTypeNames] || 'Soin'} effectué`,
      });

      return true;
    } catch (error: unknown) {
      console.error('Error logging care:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible d'enregistrer le soin",
      });
      return false;
    }
  };

  // Get care logs for a plant
  const getCareLogsForPlant = async (plantId: string) => {
    if (!user) return [];

    try {
      const { data, error } = await supabase
        .from('care_logs')
        .select('*')
        .eq('plant_id', plantId)
        .eq('user_id', user.id)
        .order('performed_at', { ascending: false })
        .limit(10);

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error: unknown) {
      console.error('Error fetching care logs:', error);
      return [];
    }
  };

  // Get plants that need care today
  const getPlantsNeedingCare = () => {
    const today = new Date().toISOString().split('T')[0];
    return plants.filter(plant => 
      (plant.next_watering && plant.next_watering <= today) || 
      (plant.next_fertilizing && plant.next_fertilizing <= today) || 
      (plant.next_repotting && plant.next_repotting <= today)
    );
  };

  // Get stats
  const getStats = () => {
    const totalPlants = plants.length;
    const healthyPlants = plants.filter(p => p.health_status === 'healthy').length;
    const warningPlants = plants.filter(p => p.health_status === 'warning').length;
    const sickPlants = plants.filter(p => p.health_status === 'sick').length;
    const plantsNeedingCare = getPlantsNeedingCare().length;

    return {
      totalPlants,
      healthyPlants,
      warningPlants,
      sickPlants,
      plantsNeedingCare,
    };
  };

  useEffect(() => {
    if (user) {
      fetchPlants();
    }
  }, [user]);

  // Quick action helpers
  const markPlantWateredToday = async (plantId: string) => {
    if (!user) return false;
    
    try {
      // Find the plant to get its watering frequency
      const plant = plants.find(p => p.id === plantId);
      await markWateredToday(user.id, plantId, plant?.watering_frequency);
      await fetchPlants(); // Refresh to get updated dates
      
      toast({
        title: "Arrosage enregistré",
        description: "La plante a été arrosée aujourd'hui",
      });
      
      return true;
    } catch (error: unknown) {
      console.error('Error marking plant watered:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible d'enregistrer l'arrosage",
      });
      return false;
    }
  };

  const markPlantFertilizedToday = async (plantId: string) => {
    if (!user) return false;
    
    try {
      // Find the plant to get its fertilizing frequency
      const plant = plants.find(p => p.id === plantId);
      await markFertilizedToday(user.id, plantId, plant?.fertilizing_frequency);
      await fetchPlants(); // Refresh to get updated dates
      
      toast({
        title: "Fertilisation enregistrée",
        description: "La plante a été fertilisée aujourd'hui",
      });
      
      return true;
    } catch (error: unknown) {
      console.error('Error marking plant fertilized:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible d'enregistrer la fertilisation",
      });
      return false;
    }
  };

  const markPlantRepottedToday = async (plantId: string) => {
    if (!user) return false;
    
    try {
      // Find the plant to get its repotting frequency
      const plant = plants.find(p => p.id === plantId);
      await markRepottedToday(user.id, plantId, plant?.repotting_frequency);
      await fetchPlants(); // Refresh to get updated dates
      
      toast({
        title: "Rempotage enregistré",
        description: "La plante a été rempotée aujourd'hui",
      });
      
      return true;
    } catch (error: unknown) {
      console.error('Error marking plant repotted:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible d'enregistrer le rempotage",
      });
      return false;
    }
  };

  return {
    plants,
    loading,
    addPlant,
    updatePlant,
    deletePlant,
    logCare,
    getCareLogsForPlant,
    getPlantsNeedingCare,
    getStats,
    refetch: fetchPlants,
    // Quick actions
    markPlantWateredToday,
    markPlantFertilizedToday,
    markPlantRepottedToday,
  };
};