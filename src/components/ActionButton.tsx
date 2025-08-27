import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface ActionButtonProps {
  onClick: () => void;
  icon: string;
  children: React.ReactNode;
  variant?: 'blue' | 'green' | 'orange';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

const variantStyles = {
  blue: "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl",
  green: "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl", 
  orange: "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl"
};

export function ActionButton({ 
  onClick, 
  icon, 
  children, 
  variant = 'blue', 
  loading = false, 
  disabled = false,
  className 
}: ActionButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={loading || disabled}
      className={cn(
        "transition-all duration-300 rounded-xl font-semibold border-0",
        variantStyles[variant],
        loading && "opacity-75",
        className
      )}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <span className="mr-2">{icon}</span>
      )}
      {children}
    </Button>
  );
}