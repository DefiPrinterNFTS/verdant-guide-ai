import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export function usePlantActions() {
  const { toast } = useToast();
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const getActionEmoji = (action: string) => {
    const emojis = {
      'watering': '💧',
      'fertilizing': '🌿', 
      'repotting': '🏺'
    };
    return emojis[action as keyof typeof emojis] || '🌱';
  };

  const getActionText = (action: string) => {
    const texts = {
      'watering': 'arrosée',
      'fertilizing': 'fertilisée',
      'repotting': 'rempotée'
    };
    return texts[action as keyof typeof texts] || 'soignée';
  };

  const getDefaultFrequency = (action: string) => {
    const frequencies = {
      'watering': 7,
      'fertilizing': 30,
      'repotting': 365
    };
    return frequencies[action as keyof typeof frequencies] || 7;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const handlePlantAction = async (action: string, plantId: string) => {
    // Set loading state
    setLoadingStates(prev => ({ ...prev, [`${plantId}-${action}`]: true }));
    
    try {
      // Get current plant data
      const { data: plant, error: fetchError } = await supabase
        .from('plants')
        .select('*')
        .eq('id', plantId)
        .single();

      if (fetchError) throw fetchError;

      // Calculate new dates
      const today = new Date().toISOString().split('T')[0];
      const frequency = plant[`${action}_frequency`] || getDefaultFrequency(action);
      const nextDate = new Date();
      
      if (action === 'repotting') {
        nextDate.setMonth(nextDate.getMonth() + frequency);
      } else {
        nextDate.setDate(nextDate.getDate() + frequency);
      }

      // Update database
      const { error: updateError } = await supabase
        .from('plants')
        .update({
          [`last_${action}`]: today,
          [`next_${action}`]: nextDate.toISOString().split('T')[0],
          updated_at: new Date().toISOString()
        })
        .eq('id', plantId);

      if (updateError) throw updateError;

      // Success notification
      const emoji = getActionEmoji(action);
      const actionText = getActionText(action);
      const nextDateFormatted = formatDate(nextDate);
      
      toast({
        title: `${emoji} ${plant.name} ${actionText} !`,
        description: `Prochain ${action === 'watering' ? 'arrosage' : action === 'fertilizing' ? 'fertilisation' : 'rempotage'} le ${nextDateFormatted}`,
        duration: 4000,
      });

      return true;

    } catch (error) {
      console.error(`Error updating plant ${action}:`, error);
      toast({
        title: "⚠️ Erreur lors de la mise à jour",
        description: "Impossible de mettre à jour la plante",
        variant: "destructive",
        duration: 4000,
      });
      return false;
    } finally {
      // Remove loading state
      setLoadingStates(prev => ({ ...prev, [`${plantId}-${action}`]: false }));
    }
  };

  const isLoading = (plantId: string, action: string) => {
    return loadingStates[`${plantId}-${action}`] || false;
  };

  return {
    handlePlantAction,
    isLoading
  };
}