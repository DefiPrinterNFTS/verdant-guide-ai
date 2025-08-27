import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Droplets, Scissors, Flower2, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlants } from "@/hooks/usePlants";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onQuickAction: (actionType: string, description: string) => void;
  isLoading: boolean;
}

export const ChatInput = ({ onSendMessage, onQuickAction, isLoading }: ChatInputProps) => {
  const [message, setMessage] = useState('');
  const [showPlantSelector, setShowPlantSelector] = useState<string | null>(null);
  const [loadingPlants, setLoadingPlants] = useState<Set<string>>(new Set());
  const { plants, markPlantWateredToday, markPlantFertilizedToday, markPlantRepottedToday } = usePlants();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const getActionEmoji = (action: string) => {
    const emojis = {
      'water_plant': '💧',
      'fertilize_plant': '🌿',
      'repot_plant': '🏺'
    };
    return emojis[action as keyof typeof emojis] || '✅';
  };

  const getActionText = (action: string) => {
    const texts = {
      'water_plant': 'arrosée',
      'fertilize_plant': 'fertilisée',
      'repot_plant': 'rempotée'
    };
    return texts[action as keyof typeof texts] || 'mise à jour';
  };

  const getActionName = (action: string) => {
    const names = {
      'water_plant': 'arrosage',
      'fertilize_plant': 'fertilisation',
      'repot_plant': 'rempotage'
    };
    return names[action as keyof typeof names] || 'action';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const calculateNextDate = (action: string, frequency?: number) => {
    const today = new Date();
    const defaultFrequencies = {
      'water_plant': 7,
      'fertilize_plant': 30,
      'repot_plant': 365
    };
    const days = frequency || defaultFrequencies[action as keyof typeof defaultFrequencies];
    const nextDate = new Date(today);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate.toISOString().split('T')[0];
  };

  const quickActions = [
    { type: 'water_plant', icon: Droplets, label: '💧 Arroser', color: 'text-blue-500' },
    { type: 'fertilize_plant', icon: Scissors, label: '🌿 Fertiliser', color: 'text-green-500' },
    { type: 'repot_plant', icon: Flower2, label: '🏺 Rempoter', color: 'text-orange-500' },
  ];

  const handleQuickActionClick = (actionType: string) => {
    if (plants.length === 0) {
      onQuickAction(actionType, `Aucune plante trouvée pour ${actionType}`);
      return;
    }
    setShowPlantSelector(actionType);
  };

  const handlePlantSelect = async (plant: { id: string; name: string }, actionType: string) => {
    const plantId = plant.id;
    const plantName = plant.name;
    
    // Ajouter à l'état de loading
    setLoadingPlants(prev => new Set(prev).add(plantId));
    
    try {
      let actionFunction;
      let nextDateField;
      let frequencyField;
      
      switch (actionType) {
        case 'water_plant':
          actionFunction = markPlantWateredToday;
          nextDateField = 'next_watering';
          frequencyField = 'watering_frequency';
          break;
        case 'fertilize_plant':
          actionFunction = markPlantFertilizedToday;
          nextDateField = 'next_fertilizing';
          frequencyField = 'fertilizing_frequency';
          break;
        case 'repot_plant':
          actionFunction = markPlantRepottedToday;
          nextDateField = 'next_repotting';
          frequencyField = 'repotting_frequency';
          break;
        default:
          throw new Error('Action non reconnue');
      }

      // Effectuer l'action
      await actionFunction(plantId);
      
      // Calculer la prochaine date
      const frequency = plant[frequencyField] || (actionType === 'water_plant' ? 7 : actionType === 'fertilize_plant' ? 30 : 365);
      const nextDate = calculateNextDate(actionType, frequency);
      
      // Toast de succès
      const emoji = getActionEmoji(actionType);
      const actionText = getActionText(actionType);
      const actionName = getActionName(actionType);
      
      toast({
        title: `${emoji} ${plantName} ${actionText} !`,
        description: `Prochain ${actionName} le ${formatDate(nextDate)}`,
        duration: 4000,
      });
      
      // Fermer le sélecteur
      setShowPlantSelector(null);
      
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      toast({
        title: "⚠️ Erreur lors de la mise à jour",
        description: "Une erreur s'est produite. Veuillez réessayer.",
        duration: 4000,
        variant: "destructive",
      });
    } finally {
      // Retirer du loading
      setLoadingPlants(prev => {
        const newSet = new Set(prev);
        newSet.delete(plantId);
        return newSet;
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Actions rapides */}
      <div className="flex gap-2 flex-wrap">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.type}
              variant="outline"
              size="sm"
              onClick={() => handleQuickActionClick(action.type)}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Icon className={cn("w-4 h-4", action.color)} />
              {action.label}
            </Button>
          );
        })}
      </div>

      {/* Sélecteur de plantes */}
      {showPlantSelector && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Sélectionnez une plante :</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPlantSelector(null)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {plants.map((plant) => {
              const isLoadingPlant = loadingPlants.has(plant.id);
              return (
                <Button
                  key={plant.id}
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePlantSelect(plant, showPlantSelector)}
                  disabled={isLoadingPlant}
                  className="text-xs flex items-center gap-1"
                >
                  {isLoadingPlant && <Loader2 className="w-3 h-3 animate-spin" />}
                  {isLoadingPlant ? `⏳ ${getActionName(showPlantSelector)}...` : plant.name}
                </Button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Champ de saisie */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tapez votre message ou utilisez les actions rapides ci-dessus..."
          className="min-h-[60px] resize-none"
          disabled={isLoading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <Button 
          type="submit" 
          disabled={!message.trim() || isLoading}
          className="self-end"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};