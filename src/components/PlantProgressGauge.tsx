import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface PlantProgressGaugeProps {
  value: number; // 0-100 percentage
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  className?: string;
}

export function PlantProgressGauge({ 
  value, 
  size = 'md', 
  showLabel = false, 
  label,
  className 
}: PlantProgressGaugeProps) {
  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value));
  
  // Determine color based on value
  const getColorClass = (val: number) => {
    if (val >= 70) return "progress-good";
    if (val >= 40) return "progress-warning";
    return "progress-danger";
  };

  const getSizeClass = (sz: string) => {
    switch (sz) {
      case 'sm': return "h-2";
      case 'lg': return "h-6";
      default: return "h-4";
    }
  };

  return (
    <div className={cn("space-y-1", className)}>
      {showLabel && label && (
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <span className="text-xs text-muted-foreground">{Math.round(clampedValue)}%</span>
        </div>
      )}
      <div className="relative">
        <Progress 
          value={clampedValue} 
          className={cn(
            getSizeClass(size),
            "transition-all duration-300",
            getColorClass(clampedValue)
          )}
        />
      </div>
    </div>
  );
}