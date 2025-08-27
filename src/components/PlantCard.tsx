import { MoreHorizontal, Droplets, Leaf, Calendar, Trash2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plant } from "@/hooks/usePlants";
import { cn } from "@/lib/utils";
import { PlantProgressGauge } from "@/components/PlantProgressGauge";

interface PlantCardProps {
  plant: Plant;
  onWaterToday?: (plantId: string) => void;
  onFertilizeToday?: (plantId: string) => void;
  onRepotToday?: (plantId: string) => void;
  onEdit?: (plant: Plant) => void;
  onDelete?: (plantId: string) => void;
  onView?: (plant: Plant) => void;
}

const healthStatusConfig = {
  healthy: { label: "En santé", variant: "default" as const },
  warning: { label: "Attention", variant: "secondary" as const },
  sick: { label: "Malade", variant: "destructive" as const },
};

const getCareUrgency = (date: string | null): { urgent: boolean; days: number } => {
  if (!date) return { urgent: false, days: 0 };
  
  const today = new Date();
  const careDate = new Date(date);
  const diffTime = careDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return {
    urgent: diffDays <= 0,
    days: diffDays
  };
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

export function PlantCard({ 
  plant, 
  onWaterToday, 
  onFertilizeToday, 
  onRepotToday,
  onEdit, 
  onDelete,
  onView 
}: PlantCardProps) {
  const wateringUrgency = getCareUrgency(plant.next_watering);
  const fertilizingUrgency = getCareUrgency(plant.next_fertilizing);
  const repottingUrgency = getCareUrgency(plant.next_repotting);

  const hasUrgentCare = wateringUrgency.urgent || fertilizingUrgency.urgent || repottingUrgency.urgent;

  // Calculate progress for each care type
  const wateringProgress = calculateCareProgress(plant.last_watering, plant.watering_frequency, plant.next_watering);
  const fertilizingProgress = calculateCareProgress(plant.last_fertilizing, plant.fertilizing_frequency, plant.next_fertilizing);
  const repottingProgress = calculateCareProgress(plant.last_repotting, plant.repotting_frequency * 30, plant.next_repotting);

  return (
    <Card className={cn(
      "group relative overflow-hidden transition-all duration-300 hover:shadow-2xl cursor-pointer rounded-2xl bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-xl hover:scale-[1.02]",
      hasUrgentCare && "ring-2 ring-warning/50 shadow-warning/20"
    )} onClick={() => onView?.(plant)}>
      <CardContent className="p-0">
        {/* Plant Image */}
        <div className="aspect-square rounded-t-2xl bg-gradient-to-br from-primary/10 to-success/10 mb-4 flex items-center justify-center overflow-hidden relative">
          {plant.photo_url ? (
            <img 
              src={plant.photo_url} 
              alt={plant.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-success/20">
              <Leaf className="w-16 h-16 text-primary/60 drop-shadow-lg" />
            </div>
          )}
          {hasUrgentCare && (
            <div className="absolute top-3 right-3 w-4 h-4 bg-gradient-to-r from-warning to-destructive rounded-full shadow-xl animate-pulse ring-2 ring-white/50" />
          )}
        </div>

        <div className="px-6 pb-6">

        {/* Plant Info */}
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1 mb-1">{plant.name}</h3>
            {(plant.common_name || plant.species) && (
              <p className="text-sm text-muted-foreground line-clamp-1">
                {plant.species && plant.common_name 
                  ? `${plant.species} • ${plant.common_name}`
                  : plant.species || plant.common_name}
              </p>
            )}
          </div>

          {/* Location & Status */}
          <div className="flex items-center justify-between">
            {plant.room && (
              <span className="text-xs text-muted-foreground bg-gradient-to-r from-muted/50 to-muted/30 px-3 py-1.5 rounded-full font-medium backdrop-blur-sm border border-border/50">
                📍 {plant.room}
              </span>
            )}
            <Badge variant={healthStatusConfig[plant.health_status as keyof typeof healthStatusConfig]?.variant || "secondary"} className="font-medium">
              {healthStatusConfig[plant.health_status as keyof typeof healthStatusConfig]?.label || plant.health_status}
            </Badge>
          </div>

          {/* Care Progress Gauges */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 flex-1">
                <Droplets className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-medium text-muted-foreground">Arrosage</span>
              </div>
              <div className="flex-1">
                <PlantProgressGauge value={wateringProgress} size="sm" />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 flex-1">
                <Leaf className="w-4 h-4 text-green-500" />
                <span className="text-xs font-medium text-muted-foreground">Engrais</span>
              </div>
              <div className="flex-1">
                <PlantProgressGauge value={fertilizingProgress} size="sm" />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 flex-1">
                <Calendar className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-medium text-muted-foreground">Rempotage</span>
              </div>
              <div className="flex-1">
                <PlantProgressGauge value={repottingProgress} size="sm" />
              </div>
            </div>
          </div>

          {/* Urgent Care Alerts */}
          {hasUrgentCare && (
            <div className="space-y-2 p-4 bg-gradient-to-r from-warning/10 to-destructive/10 border border-warning/30 rounded-xl backdrop-blur-sm shadow-inner">
              {wateringUrgency.urgent && (
                <div className="flex items-center gap-2 text-sm">
                  <Droplets className="w-4 h-4 text-blue-500" />
                  <span className="text-warning font-medium">
                    Arrosage {wateringUrgency.days === 0 ? "aujourd'hui" : `en retard de ${Math.abs(wateringUrgency.days)} jour(s)`}
                  </span>
                </div>
              )}
              
              {fertilizingUrgency.urgent && (
                <div className="flex items-center gap-2 text-sm">
                  <Leaf className="w-4 h-4 text-green-500" />
                  <span className="text-warning font-medium">
                    Fertilisation {fertilizingUrgency.days === 0 ? "aujourd'hui" : `en retard de ${Math.abs(fertilizingUrgency.days)} jour(s)`}
                  </span>
                </div>
              )}

              {repottingUrgency.urgent && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  <span className="text-warning font-medium">
                    Rempotage {repottingUrgency.days === 0 ? "aujourd'hui" : `en retard de ${Math.abs(repottingUrgency.days)} jour(s)`}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex items-center gap-2 pt-3 border-t border-border/50">
            {wateringUrgency.urgent && onWaterToday && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => { e.stopPropagation(); onWaterToday(plant.id); }}
                className="flex-1 text-xs h-8 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 border-blue-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <Droplets className="w-3 h-3 mr-1" />
                💧 Arroser
              </Button>
            )}
            
            {fertilizingUrgency.urgent && onFertilizeToday && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => { e.stopPropagation(); onFertilizeToday(plant.id); }}
                className="flex-1 text-xs h-8 bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 text-green-700 border-green-200 hover:border-green-300 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <Leaf className="w-3 h-3 mr-1" />
                🌿 Fertiliser
              </Button>
            )}

            {repottingUrgency.urgent && onRepotToday && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => { e.stopPropagation(); onRepotToday(plant.id); }}
                className="flex-1 text-xs h-8 bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 text-orange-700 border-orange-200 hover:border-orange-300 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <Calendar className="w-3 h-3 mr-1" />
                🏺 Rempoter
              </Button>
            )}

            {/* More Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 hover:bg-muted transition-all duration-200 hover:shadow-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="backdrop-blur-sm bg-card/95 border-border/50 shadow-xl">
                {onView && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onView(plant); }} className="hover:bg-muted/50">
                    <Eye className="w-4 h-4 mr-2" />
                    Voir détails
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(plant); }} className="hover:bg-muted/50">
                    Modifier
                  </DropdownMenuItem>
                )}
                {onWaterToday && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onWaterToday(plant.id); }} className="hover:bg-muted/50">
                    <Droplets className="w-4 h-4 mr-2" />
                    💧 Arrosée aujourd'hui
                  </DropdownMenuItem>
                )}
                {onFertilizeToday && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onFertilizeToday(plant.id); }} className="hover:bg-muted/50">
                    <Leaf className="w-4 h-4 mr-2" />
                    🌿 Fertilisée aujourd'hui
                  </DropdownMenuItem>
                )}
                {onRepotToday && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRepotToday(plant.id); }} className="hover:bg-muted/50">
                    <Calendar className="w-4 h-4 mr-2" />
                    🏺 Rempotée aujourd'hui
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem 
                    onClick={(e) => { e.stopPropagation(); onDelete(plant.id); }}
                    className="text-destructive focus:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default PlantCard;