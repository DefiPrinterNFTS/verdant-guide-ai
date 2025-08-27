import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlantData {
  id?: string;
  name?: string;
  common_name?: string;
  species?: string;
  watering_frequency?: number;
  fertilizing_frequency?: number;
  repotting_frequency?: number;
  light_condition?: string;
  description?: string;
  notes?: string;
}

interface PlantSuggestionCardProps {
  plant: PlantData;
  onClick: (plant: PlantData) => void;
  className?: string;
}

export function PlantSuggestionCard({ plant, onClick, className }: PlantSuggestionCardProps) {
  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-[1.02] border border-border/50 bg-card/80 backdrop-blur-sm",
        className
      )}
      onClick={() => onClick(plant)}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm line-clamp-1">
              {plant.common_name || plant.name}
            </h4>
            {plant.species && (
              <p className="text-xs text-muted-foreground line-clamp-1 italic">
                {plant.species}
              </p>
            )}
            <div className="flex gap-1 mt-2 flex-wrap">
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                💧 {plant.watering_frequency || 7}j
              </Badge>
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                🌿 {plant.fertilizing_frequency || 30}j
              </Badge>
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                🏺 {plant.repotting_frequency || 12}m
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}