import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface PremiumFeatureProps {
  feature: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline";
  className?: string;
}

const PremiumFeature = ({ 
  feature, 
  size = "sm", 
  variant = "outline",
  className = "" 
}: PremiumFeatureProps) => {
  const { toast } = useToast();

  const handleUpgrade = () => {
    toast({
      title: "Fonctionnalité Premium",
      description: `${feature} est disponible avec le plan Premium. Passez à la version complète pour accéder à toutes les fonctionnalités !`,
      duration: 4000,
    });
  };

  return (
    <div className="space-y-2">
      <Badge variant="secondary" className="mb-2">
        <Crown className="w-3 h-3 mr-1" />
        Premium
      </Badge>
      <Button 
        onClick={handleUpgrade}
        size={size}
        variant={variant}
        className={`${className} border-dashed border-2 border-primary/50 hover:border-primary transition-all duration-200`}
      >
        <Sparkles className="w-4 h-4 mr-2" />
        Upgrade Plan
      </Button>
    </div>
  );
};

export default PremiumFeature;